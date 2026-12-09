# HTTP routes on design.teemay.org

One JSON file, `terragrunt/modules/cloudflare-teemay-edge/studio-mcp.json`, lists them for the
edge and the origin.

| Path | Method | Edge | Purpose |
| --- | --- | --- | --- |
| `/.well-known/oauth-protected-resource/mcp` | GET | bypass for connector ranges | RFC 9728 |
| `/.well-known/oauth-authorization-server` | GET | bypass | RFC 8414 |
| `/oauth/register` | POST | bypass | dynamic client registration |
| `/oauth/token` | POST | bypass | code and refresh exchange |
| `/mcp` | POST | bypass | MCP; 401 with `WWW-Authenticate: Bearer resource_metadata=…` |
| `/oauth/authorize` | GET, POST | Access | consent; identity from the verified Access JWT |
| `/studio-api/state` | GET | Access | me, branches, badges, editors |
| `/studio-api/presence` | POST | Access | heartbeat `{branch}` |
| `/studio-api/preview` | POST | Access | project a branch on demand `{branch}` |

Everything else on the hostname goes to Studio as before.
