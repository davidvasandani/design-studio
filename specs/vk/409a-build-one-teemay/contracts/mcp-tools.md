# MCP tools

Endpoint `POST https://design.teemay.org/mcp` (streamable HTTP, JSON responses), bearer token.
Errors are tool results with `isError: true` and a sentence saying what to do next.

| Tool | Scope | Input | Result |
| --- | --- | --- | --- |
| `resolve_canvas` | read | `url` | `{title, url, prototype, branch: {name, state, pr?}, notes: [{text, screen?}], screens: [{name, url}]}` |
| `search` | read | `query`, `kind?: prototype\|canvas` | `[{kind, title, url, prototype, owner, branch, updated}]` |
| `list_branches` | read | — | `[{name, editable, previewUrl?, check?, editors, pr?}]` |
| `get_guidelines` | read | — | the text of teemay `docs/design/studio-editing.md` on `main` |
| `read_file` | read | `branch?` (default `main`), `path` | `{path, content, version}` |
| `search_files` | read | `branch?`, `query`, `glob?` | `[{path, line, text}]`, capped |
| `check_status` | read | `branch`, `commit?` | `{commit, status, stale, steps: [{name, status, logTail}]}` |
| `new_branch` | edit | `name` | `{branch, previewUrl}` |
| `edit_file` | edit | `branch?`, `path`, `request`, and `content` or `old`/`new`, `base?` | `{branch, commit, previewUrl, version}`; from `main` it creates a branch first |
| `send_to_dev` | edit | `branch` | `{pr: {number, url}, commit}` or a refusal naming the failed or stale check |

Rules: paths must lie in `web/src/**`, `web/e2e/fixtures/**` or `web/e2e/screens.mjs`. A read
token calling an edit tool gets `isError` with "this identity is read-only". `edit_file` with a
`base` that no longer matches returns a conflict with the current `version`.
