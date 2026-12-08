# Authentication and configuration

Every API command needs two things: the helpdesk **domain** and an **API key**. The CLI uses
Freshdesk's API key authentication (HTTPS Basic, key as the user name). There is no OAuth flow.

## Which credential is used

For each command, the first of these that is set wins.

API key:

1. `--api-key <key>` (visible in shell history and process lists; prefer the alternatives)
2. `FRESHDESK_API_KEY`
3. The key saved for the selected profile

Domain:

1. `--domain <slug or hostname>`
2. `FRESHDESK_DOMAIN`
3. The domain saved in the selected profile

Profile:

1. `--profile <name>`
2. `FRESHDESK_PROFILE`
3. The current profile (`freshdesk auth use <name>`)

Environment credentials override a selected profile; unset them to use a saved login.
`freshdesk auth status` shows the profile, domain and `credential_source` (`flag`, `environment`,
`keychain`, `file` or `none`) without loading the key. `freshdesk auth status --verify` makes one
`GET /api/v2/agents/me` request.

A bare account slug (`yourcompany`) becomes `https://yourcompany.freshdesk.com`. You may also pass an
HTTPS hostname. Use the account's Freshdesk domain rather than a custom portal CNAME. Credentials are
never forwarded through redirects.

## Getting an API key

In Freshdesk: profile picture > Profile settings > API key. The key has the permissions of
that agent. To revoke it, regenerate it on the same page; `freshdesk auth logout` only removes the
local copy.

## Environment only (CI and agents)

```sh
export FRESHDESK_DOMAIN=yourcompany
export FRESHDESK_API_KEY=...            # nothing is saved to disk
freshdesk --read-only agents me -o json
```

## Saved login (keychain)

```sh
freshdesk auth login --domain yourcompany --profile support   # hidden prompt, verified, saved
printf '%s' "$KEY" | freshdesk auth login --domain yourcompany --key-stdin
freshdesk auth login --domain yourcompany --no-verify          # save without a request
freshdesk auth login --domain yourcompany --save-read-only     # profile that can never write
```

Login checks the key with `GET /api/v2/agents/me` before saving (unless `--no-verify`). Non-interactive
logins need `--key-stdin` or `FRESHDESK_API_KEY`. The key goes to the OS keychain (macOS Keychain,
Windows Credential Manager, Secret Service on Linux) under the service `freshdesk-cli`. When
`FRESHDESK_CONFIG` points to a non-default file, the service name gets a short hash of that path so
separate configs do not share keys.

Without a keychain, login fails rather than falling back silently. Choose one of:

- `freshdesk auth login --insecure-storage`: a plaintext `secrets.yaml` next to the config file, mode
  `0600` on Unix (Windows relies on the user's filesystem ACLs).
- `FRESHDESK_API_KEY` with no login at all.

## Profiles

```sh
freshdesk auth login --domain company-a --profile company-a
freshdesk auth login --domain company-b --profile company-b
freshdesk auth list                        # profiles, never keys
freshdesk auth use company-b               # change the current profile
freshdesk --profile company-a tickets list # one command against another account
freshdesk auth logout                      # remove the selected profile and its saved key
```

`freshdesk config show`, `config list-profiles` and `config use-profile NAME` are equivalents of
`auth status`, `auth list` and `auth use`. A read-only profile (`--save-read-only`) blocks API writes,
profile changes and self-update; it cannot be lifted with `--read-only=false`.

## Where things are stored

| File | Contents | Permissions |
| --- | --- | --- |
| `~/.config/freshdesk-cli/config.yaml` | Profiles: domain, token store, secret reference, read-only flag | directory `0700`, atomic writes under a lock file |
| OS keychain, service `freshdesk-cli` | API keys (default) | managed by the OS |
| `~/.config/freshdesk-cli/secrets.yaml` | API keys, only with `--insecure-storage` | `0600` on Unix |
| `~/.config/freshdesk-cli/last-failure.json`, `reports.json` | Scrubbed last failed command and report-bug rate limit | `0600` |

`XDG_CONFIG_HOME` moves the directory to `$XDG_CONFIG_HOME/freshdesk-cli/`; `FRESHDESK_CONFIG` sets
the config file path, and the other files live next to it. API keys are never written to the config
file, logs, errors, previews or resolved flags.

## Environment variables

| Variable | Meaning |
| --- | --- |
| `FRESHDESK_DOMAIN` | Account slug or HTTPS hostname |
| `FRESHDESK_API_KEY` | API key; overrides profiles |
| `FRESHDESK_PROFILE` | Profile to use |
| `FRESHDESK_CONFIG` | Full config file path |
| `FRESHDESK_READ_ONLY` | `1` or `true` blocks writes (sticky) |
| `FRESHDESK_NO_INPUT` | `1` or `true` disables prompts (sticky; writes need `--yes`) |
| `FRESHDESK_QUIET` | `1` or `true` hides informational stderr lines |
| `FRESHDESK_VERBOSE` | `1` or `true` logs HTTP method, path and status to stderr |
| `FRESHDESK_NO_BUG_REPORTS` / `NO_BUG_REPORTS` | Turn off `report-bug` and the recording of failed commands |
| `XDG_CONFIG_HOME` | Base directory for `freshdesk-cli/config.yaml` |
