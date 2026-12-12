# Prior knowledge: 7e63-design-studio-br

Sources: `homelab/knowledge-base/running-untrusted-branch-code-beside-a-service.md`, `teemay-design-studio.md` and `activation-restarts-and-in-flight-work.md` (all tagged `vk/409a-build-one-teemay` = VAS-1313), plus `design-studio/specs/vk/409a-build-one-teemay/`.

- **Executors share the supervisor's primary group** (`teemay-studio-runner`). The KB already warns that `RestrictSUIDSGID=true` denies setting the setgid bit, and that nothing should depend on set-group-ID inheritance. The `seed/` folder breaks that rule: it is `2750`, its writer (the runner) and its reader (the executor) share a primary group, so the bit is unnecessary and it is what causes the EPERM. The KB's "shared folders need 2750" rule applies only when the reader's group differs from the writer's primary group (`results/` → `teemay-studio-mcp`, and the `out/*` folders).
- **The runner is not restarted on deploy** (`restartIfChanged = false`). A timer restarts it when idle, and only when the package changed. Activation still re-runs `systemd-tmpfiles`, so a tmpfiles `d` rule can change a live folder's mode underneath a running runner. That is the regression path.
- **#1997 fixed a related shell issue** for the same reason: node's stdio pipes are sockets, so bash sourced `/etc/bashrc` → `/etc/set-environment` and replaced PATH. It was patched with `__NIXOS_SET_ENVIRONMENT_DONE`, not at the root.
- **Rehearse against a copy of live state.** Tests that run as one user, without the unit's sandbox, missed this. A VM-test or systemd-run smoke check with the unit's real properties is the right guard.
- **A job id is `kind.slug.commit12.counter`.** The counter is global, so `.6` does not mean "sixth retry".
- **The server re-queues a failed preview** only when the queue write itself failed (`!projection.job`), when main moves, or on a new save. An infrastructure failure the runner reports stays failed until then.
