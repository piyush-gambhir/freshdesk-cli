package cmd

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

// fakeGH puts a gh stub first on PATH that logs each call and answers
// `issue list` with listJSON; it returns the log path. Reports are never filed.
func fakeGH(t *testing.T, listJSON string) string {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("shell stub")
	}
	binDir := t.TempDir()
	logPath := filepath.Join(binDir, "calls.log")
	script := `#!/bin/sh
echo "ARGS: $*" >> "` + logPath + `"
case "$1 $2" in
  "issue list") printf '%s' '` + listJSON + `' ;;
  "issue create") cat >> "` + logPath + `"; echo "https://github.com/piyush-gambhir/freshdesk-cli/issues/42" ;;
  "issue comment") cat >> "` + logPath + `" ;;
esac
`
	if err := os.WriteFile(filepath.Join(binDir, "gh"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", binDir+string(os.PathListSeparator)+os.Getenv("PATH"))
	return logPath
}

func TestReportBugFilesScrubbedIssueWithLastFailure(t *testing.T) {
	isolate(t)
	log := fakeGH(t, `[]`)
	t.Setenv("FRESHDESK_DOMAIN", "acme")
	t.Setenv("FRESHDESK_API_KEY", "privatekey123")
	tr := transportFunc(func(*http.Request) (*http.Response, error) {
		return response(404, `{"description":"Ticket 987654 for jane@acme.com not found at https://acme.freshdesk.com/api/v2/tickets/987654"}`, nil), nil
	})
	if code, _, _ := call(t, tr, "", "tickets", "get", "987654", "-o", "json"); code == 0 {
		t.Fatal("expected the lookup to fail")
	}
	code, out, stderr := call(t, nil, "", "report-bug", "-t", "tickets get fails for jane@acme.com", "-d", "on acme.freshdesk.com ticket 987654", "-o", "json")
	if code != 0 {
		t.Fatalf("%d %s", code, stderr)
	}
	var res struct{ Action, URL string }
	if err := json.Unmarshal([]byte(out), &res); err != nil || res.Action != "created" || !strings.HasSuffix(res.URL, "/issues/42") {
		t.Fatalf("result = %q (%v)", out, err)
	}
	calls, _ := os.ReadFile(log)
	c := string(calls)
	for _, want := range []string{"issue create -R piyush-gambhir/freshdesk-cli --title [freshdesk] tickets get fails for <email>",
		"--label agent-report", "freshdesk tickets get <value> -o <value>", "### Error", "auth: api_key"} {
		if !strings.Contains(c, want) {
			t.Errorf("gh calls lack %q:\n%s", want, c)
		}
	}
	for _, leak := range []string{"jane", "acme", "privatekey123"} {
		if strings.Contains(c, leak) {
			t.Errorf("report leaked %q:\n%s", leak, c)
		}
	}
}

func TestReportBugDryRunAndDuplicateAndReadOnly(t *testing.T) {
	isolate(t)
	log := fakeGH(t, `[{"number":7,"title":"[freshdesk] crash on list","url":"https://github.com/piyush-gambhir/freshdesk-cli/issues/7"}]`)
	t.Setenv("FRESHDESK_READ_ONLY", "1")
	code, out, stderr := call(t, nil, "", "report-bug", "-t", "crash on list", "--dry-run")
	if code != 0 || !strings.Contains(out, "Title: [freshdesk] crash on list") {
		t.Fatalf("dry run: %d %q %q", code, out, stderr)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("dry run called gh: %s", calls)
	}
	code, out, stderr = call(t, nil, "", "report-bug", "-t", "crash on list", "-o", "json")
	if code != 0 || !strings.Contains(out, `"commented"`) || !strings.Contains(out, "/issues/7") {
		t.Fatalf("duplicate: %d %q %q", code, out, stderr)
	}
	if calls, _ := os.ReadFile(log); !strings.Contains(string(calls), "ARGS: issue comment 7") || strings.Contains(string(calls), "issue create") {
		t.Fatalf("expected a comment on #7, got:\n%s", calls)
	}
}

func TestReportBugWithoutGHPrintsLink(t *testing.T) {
	isolate(t)
	t.Setenv("PATH", t.TempDir()) // no gh on PATH
	code, out, stderr := call(t, nil, "", "report-bug", "-t", "something broke")
	if code != 0 || !strings.HasPrefix(out, "https://github.com/piyush-gambhir/freshdesk-cli/issues/new?") {
		t.Fatalf("%d %q %q", code, out, stderr)
	}
}

func TestReportBugResolvesWithoutNetwork(t *testing.T) {
	isolate(t)
	for dry, want := range map[bool]string{false: `"effect": "external-write"`, true: `"effect": "read"`} {
		args := []string{"commands", "resolve", "--", "report-bug", "-t", "x"}
		if dry {
			args = append(args, "--dry-run")
		}
		code, out, stderr := call(t, nil, "", args...)
		if code != 0 || !strings.Contains(out, want) {
			t.Fatalf("%v: %d %s %s", args, code, out, stderr)
		}
	}
}

func TestReportBugRemovesTypedValuesFromError(t *testing.T) {
	isolate(t)
	fakeGH(t, `[]`)
	t.Setenv("FRESHDESK_DOMAIN", "example")
	t.Setenv("FRESHDESK_API_KEY", "privatekey123")
	tr := transportFunc(func(*http.Request) (*http.Response, error) {
		return response(404, `{"description":"no company zorblaxco in this helpdesk"}`, nil), nil
	})
	if code, _, _ := call(t, tr, "", "api", "request", "GET", "/api/v2/companies/zorblaxco"); code == 0 {
		t.Fatal("expected the request to fail")
	}
	code, out, stderr := call(t, nil, "", "report-bug", "-t", "api request fails", "--dry-run")
	if code != 0 || !strings.Contains(out, "### Error") {
		t.Fatalf("%d %q %q", code, out, stderr)
	}
	if strings.Contains(strings.ToLower(out), "zorblaxco") {
		t.Fatalf("report kept a typed value:\n%s", out)
	}
}

func TestReportBugOffSwitch(t *testing.T) {
	isolate(t)
	log := fakeGH(t, `[]`)
	t.Setenv("FRESHDESK_DOMAIN", "example")
	t.Setenv("FRESHDESK_API_KEY", "privatekey123")
	t.Setenv("FRESHDESK_NO_BUG_REPORTS", "1")
	tr := transportFunc(func(*http.Request) (*http.Response, error) {
		return response(404, `{"description":"not found"}`, nil), nil
	})
	if code, _, _ := call(t, tr, "", "tickets", "get", "987654"); code == 0 {
		t.Fatal("expected the lookup to fail")
	}
	if _, err := os.Stat(filepath.Join(filepath.Dir(os.Getenv("FRESHDESK_CONFIG")), "last-failure.json")); err == nil {
		t.Fatal("a failure was recorded with FRESHDESK_NO_BUG_REPORTS=1")
	}
	code, _, stderr := call(t, nil, "", "report-bug", "-t", "something broke")
	if code == 0 || !strings.Contains(stderr, "FRESHDESK_NO_BUG_REPORTS") {
		t.Fatalf("report-bug while off: %d %q", code, stderr)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("gh was called while reporting is off: %s", calls)
	}
}
