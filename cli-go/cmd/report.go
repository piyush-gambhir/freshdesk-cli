package cmd

import (
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"time"

	"github.com/piyush-gambhir/freshdesk-cli/cli-go/internal/build"
	"github.com/piyush-gambhir/freshdesk-cli/cli-go/internal/config"
	"github.com/piyush-gambhir/freshdesk-cli/cli-go/internal/report"
	"github.com/spf13/cobra"
	"github.com/spf13/pflag"
)

// reportRepo receives bug reports.
const reportRepo = "piyush-gambhir/freshdesk-cli"

// recentFailure is how old the last failure may be and still be attached by default.
const recentFailure = 15 * time.Minute

// reportConfig describes this CLI to the report package. Customer helpdesks
// are <company>.freshdesk.com, so freshdesk.com is deliberately not an allowed
// host: only github.com, which is the same for everyone, is kept.
func (a *app) reportConfig() report.Config {
	dir := ""
	if path, err := config.Path(); err == nil {
		dir = filepath.Dir(path)
	}
	return report.Config{
		App:          "freshdesk",
		Repo:         reportRepo,
		Dir:          dir,
		Version:      build.Version,
		Commit:       build.Commit,
		Auth:         a.reportAuthType(),
		AllowedHosts: []string{"github.com"},
	}
}

// reportAuthType names the auth method in use, never the credential.
func (a *app) reportAuthType() string {
	if a.apiKey != "" || os.Getenv("FRESHDESK_API_KEY") != "" {
		return "api_key"
	}
	cfg, _, err := a.load()
	if err != nil {
		return ""
	}
	if p, ok := cfg.Profiles[cfg.ProfileName(a.profile)]; ok && p.SecretID != "" {
		return "api_key"
	}
	return ""
}

func (a *app) reportBugCmd() *cobra.Command {
	var title, desc string
	var noLast, last bool
	c := &cobra.Command{
		Use:         "report-bug",
		Aliases:     []string{"bug"},
		Short:       "Report a bug in this CLI to its maintainers (scrubbed GitHub issue)",
		Annotations: effect("conditional"),
		Long: `Report a bug in this CLI as a public GitHub issue on ` + reportRepo + `.

Use it when the CLI itself misbehaves: a crash, wrong or missing output, a
confusing error, a flag that does not work, or a missing feature you needed.
Not for login problems, typos, permission errors or Freshdesk outages.

The last failed freshdesk command (if it failed in the last 15 minutes) is
attached automatically. Everything is scrubbed before it leaves your machine:
the command keeps only its words and flag names, and tokens, emails, URLs,
hosts (including your helpdesk domain), IPs, ids and quoted text are removed
from the error and from your title and description, as are the values you typed
if Freshdesk echoes them back. The report includes the CLI version, OS and auth
method, never your helpdesk or account.

Reports are public. To turn reporting off, set NO_BUG_REPORTS=1 (every CLI by
this author) or FRESHDESK_NO_BUG_REPORTS=1 (this one): nothing is recorded and
report-bug refuses to file.

It needs no Freshdesk credentials and makes no Freshdesk request, so it also
works in read-only mode. --dry-run shows the report without filing it.

Filed with the GitHub CLI (gh) when it is installed and signed in; an open
report with the same title gets a comment instead of a duplicate. Without gh,
a prefilled link to open the issue is printed. At most 5 reports a day.`,
		Example: `  freshdesk report-bug -t "tickets list --all stops after page 2" -d "Ran tickets list --all; got 60 of 250 tickets"
  freshdesk report-bug -t "crash on tickets get" --dry-run -o json`,
		Args: cobra.NoArgs,
		RunE: func(cmd *cobra.Command, args []string) error {
			rc := a.reportConfig()
			r := report.Report{Title: title, Description: desc}
			if !noLast {
				f, err := report.LastFailure(rc)
				switch {
				case err == nil && (last || failedRecently(f.At)):
					r.Failure = f
				case last:
					return err
				}
			}
			machine := a.format == "json" || a.format == "yaml"
			if a.dryRun {
				t, body := report.Preview(rc, r)
				if machine {
					return a.print(map[string]any{"title": t, "body": body, "repo": rc.Repo})
				}
				fmt.Fprintf(a.out, "Title: %s\n\n%s", t, body)
				return nil
			}
			res, err := report.Submit(rc, r)
			if err != nil {
				return err
			}
			if !a.quiet {
				switch res.Action {
				case "created":
					fmt.Fprintf(a.errOut, "Filed %s\n", res.URL)
				case "commented":
					fmt.Fprintf(a.errOut, "An open report has the same title; added this occurrence to %s\n", res.URL)
				default:
					fmt.Fprintln(a.errOut, "GitHub CLI (gh) is not available or not signed in. Open this link to file the report:")
				}
			}
			if machine {
				return a.print(res)
			}
			fmt.Fprintln(a.out, res.URL)
			return nil
		},
	}
	c.Flags().StringVarP(&title, "title", "t", "", "One line: what broke (required)")
	c.Flags().StringVarP(&desc, "description", "d", "", "What you ran, what you expected, what happened instead")
	c.Flags().BoolVar(&last, "last", false, "Attach the last failed command even if it is older than 15 minutes")
	c.Flags().BoolVar(&noLast, "no-last", false, "Do not attach the last failed command")
	c.MarkFlagsMutuallyExclusive("last", "no-last")
	return c
}

func failedRecently(at string) bool {
	t, err := time.Parse(time.RFC3339, at)
	return err == nil && time.Since(t) < recentFailure
}

// maskedCommandLine renders args with every value replaced, for bug reports,
// and returns the values so they can be removed from the error text too.
func maskedCommandLine(root *cobra.Command, args []string) (string, []string) {
	cur := root
	isCommand := func(word string, _ int) bool {
		for _, c := range cur.Commands() {
			if c.Name() == word || slices.Contains(c.Aliases, word) {
				cur = c
				return true
			}
		}
		return false
	}
	takesValue := func(name string) bool {
		for c := cur; c != nil; c = c.Parent() {
			for _, fs := range []*pflag.FlagSet{c.Flags(), c.PersistentFlags()} {
				var f *pflag.Flag
				if len(name) == 1 {
					f = fs.ShorthandLookup(name)
				} else {
					f = fs.Lookup(name)
				}
				if f != nil {
					return f.NoOptDefVal == ""
				}
			}
		}
		return false
	}
	return report.MaskArgsValues("freshdesk", args, isCommand, takesValue)
}

// recordFailure keeps a scrubbed copy of a failed command for report-bug.
// Offline discovery (commands) never writes files, so its failures are skipped.
func (a *app) recordFailure(root *cobra.Command, args []string, err error) {
	if len(args) > 0 && (args[0] == "report-bug" || args[0] == "bug" || args[0] == "commands") {
		return
	}
	rc := a.reportConfig()
	masked, values := maskedCommandLine(root, args)
	rc.Values = values
	report.RecordFailure(rc, masked, err)
}
