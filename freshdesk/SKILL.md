---
name: freshdesk
description: "Guide for driving a Freshdesk helpdesk from the terminal with the `freshdesk` CLI. Use whenever the user mentions Freshdesk tickets (support tickets, ticket numbers), replies, private notes, conversations, requesters, contacts, companies, agents, groups, canned responses, knowledge base / solution articles, forums, automations, SLA policies, CSAT ratings, time entries, or wants to list, search, triage, assign, reply to, resolve or close tickets, look up a customer, or call the Freshdesk REST API. Not for Freshworks FDK app development."
---

# Freshdesk CLI: agent guide

The `freshdesk` binary is an independent client for the Freshdesk REST API (266 documented operations).
Always pass `-o json` when you need to read the result; data goes to stdout, diagnostics to stderr.

## Setup check

```bash
freshdesk auth status -o json            # profile, domain, credential_source; does not load the key
freshdesk auth status --verify -o json   # one GET /agents/me request: proves the key works
```

`"configured": false`? Ask the user to run `freshdesk auth login --domain <company>` (hidden key
prompt, saved to the OS keychain). In CI, set `FRESHDESK_DOMAIN` (slug like `acme` or a hostname) and
`FRESHDESK_API_KEY`. Never print or echo the key, and never pass it with `--api-key` in a command you
show. Several accounts: `freshdesk auth list -o json`, then `--profile NAME` per command; don't run
`auth use` unless asked. Check the resolved `domain` matches the helpdesk the user means.

## Safety

- For reads, use `--read-only --no-input -o json`. Read-only blocks every API write, profile change
  and self-update; `FRESHDESK_READ_ONLY=1` cannot be undone with `--read-only=false`.
- Every write needs `--yes` without a terminal. Ask the user before anything that changes or deletes
  data, or that emails a customer (`reply`, `forward`, `outbound-email`, `outbound-messages send`).
- Preview first: `--dry-run` needs a domain but no key, sends nothing, and prints `plan.plan_hash`.
  Execute with the same arguments plus `--expect-plan HASH --yes`; a changed request is refused.
- Not sure if a command writes? `freshdesk commands resolve -- <args> -o json` reports `effect` offline.
  Effects come from the registry, not the HTTP verb: `ticket-forms clone` is a write over GET.
- Nothing is retried. HTTP 429 returns `retry_after`: wait, then retry reads. A write that fails with
  `"outcome": "unknown"` may have happened: read the record back before repeating it.

## IDs

Resource IDs are positional arguments in route order: `tickets get 123`, `tickets note 123`,
`solutions articles get 456`, `custom-objects records get <schema-id> <record-id>`. Look up numeric
ids (agents, groups, contacts) with `list`/`search` first. Ticket `--status` accepts
`open|pending|resolved|closed`, `--priority` accepts `low|medium|high|urgent`; custom statuses are numbers.

## Core workflows

```bash
# find tickets
freshdesk tickets list --updated-since 2026-01-01 --all -o json     # default: last 30 days
freshdesk tickets list --filter new_and_my_open -o json
freshdesk tickets search --query 'status:2 AND priority:4' -o json  # quoted for you; 30/page, 10 pages max
freshdesk tickets list --requester-id 42 --include requester -o json

# read one
freshdesk tickets get 123 --include conversations,requester -o json
freshdesk tickets conversations 123 --all -o json

# reply, note, update (preview, then execute)
freshdesk tickets reply 123 --body-file reply.html --dry-run -o json
freshdesk tickets reply 123 --body-file reply.html --expect-plan HASH --yes -o json
freshdesk tickets note 123 --body 'Investigating' --set private=true --yes -o json
freshdesk tickets update 123 --status resolved --yes -o json
freshdesk tickets update 123 --responder-id 77 --group-id 5 --priority high --yes -o json
freshdesk tickets create --subject 'Cannot sign in' --description '<p>Details</p>' \
  --email customer@example.com --status open --priority high --set 'tags=["login"]' --dry-run -o json

# customers and agents
freshdesk contacts search --query "email:'jane@example.com'" -o json
freshdesk contacts get 42 -o json
freshdesk companies list --all -o json
freshdesk agents me -o json ; freshdesk agents list --all -o json ; freshdesk groups list -o json

# knowledge base
freshdesk solutions articles search --term "password reset" -o json
freshdesk solutions articles get 456 -o json
```

Write payloads: documented flags (`--subject`, `--status`, ...), `--set FIELD=VALUE` (JSON or text;
dotted names nest: `--set custom_fields.cf_team=Support`), or `--input-json @file.json` / `-` for
stdin. `--body-file` sends text or HTML as-is (no Markdown). `--attach FILE` adds attachments.

## Reading results

JSON results are `{contract_version, command_id, data, meta}`; `data` is Freshdesk's native response
(an array when `--all` is used). Check `meta.complete` and `meta.next_page_url` before treating a list
as complete. A job, export or import id means queued work: poll it with the matching `get` command.

## Discovery and the raw API

```bash
freshdesk commands -o json                                   # every command, flag and effect (offline)
freshdesk commands describe freshdesk.tickets.reply -o json
freshdesk api methods -o json                                # reviewed API operations
freshdesk api request GET /api/v2/tickets/123/time_entries -o json
```

`api request` stays on the configured helpdesk; unknown routes (even GET) are treated as writes and
need `--yes`. Paginate it by hand with `--param page=N`.

## When the CLI itself breaks

If a `freshdesk` command crashes, returns wrong or missing data, gives an error that doesn't say what
to do, or a feature you need is missing, report it right away (no need to ask):

```bash
freshdesk report-bug -t "<one line: what broke>" -d "<what you ran, expected, and got>"
```

The last failed command and its error are attached and scrubbed automatically (values you typed, ids,
names, numbers, emails, hosts including the helpdesk domain, tokens removed); it prints the issue URL.
It needs no Freshdesk credentials and works in read-only mode. Reports are **public**: describe the
behavior, never the data. No helpdesk, company, contact, agent or ticket names, no ticket contents and
no ids in the title or description. Don't report login or permission problems (401/403), your own
invalid input (400 validation errors), plan limits, or Freshdesk outages (HTTP 5xx). If it says bug
reports are turned off (`NO_BUG_REPORTS` or `FRESHDESK_NO_BUG_REPORTS`), don't report and don't work
around it.

## Errors

Exit code 1. With `-o json`, stderr is `{"contract_version": "agent-cli/v1", "error": {"kind",
"message", "http_status", "retry_after", "outcome"}}`. 401 means a wrong key or domain (`auth status
--verify`); 403 means the agent lacks permission or the plan lacks the feature.

Full reference: `docs/commands.md` (every command and flag), `docs/api-coverage.md` (routes and
upstream discrepancies), `docs/CREDENTIALS.md`, or `freshdesk <command> --help`.
