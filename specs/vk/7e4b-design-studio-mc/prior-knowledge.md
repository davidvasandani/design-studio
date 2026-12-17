# Prior knowledge for 7e4b-design-studio-mc

Searched homelab/knowledge-base for Teemay Studio, the connector and branch previews.

- [Studio Git provenance](https://github.com/davidvasandani/homelab/blob/main/knowledge-base/teemay-design-studio.md) documents persistent authored workspace state and stable prototype identities. Change the managed app branch, preserve history and queue the existing preview job. A build alone cannot prove rollout.
- [Running branch code](https://github.com/davidvasandani/homelab/blob/main/knowledge-base/running-untrusted-branch-code-beside-a-service.md) separates the credentialed connector, supervisor and executor. Keep reversals in Git plumbing with hooks disabled. Bind preview and check results to the new commit. Treat preview code as untrusted.
- [Activation and in-flight work](https://github.com/davidvasandani/homelab/blob/main/knowledge-base/activation-restarts-and-in-flight-work.md) describes long-running runner jobs. Reuse the queue without changing service permissions or lifecycle.
