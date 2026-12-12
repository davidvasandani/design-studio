# Research

## EPERM from cp under RestrictSUIDSGID
- On think5, `systemd-run -p RestrictSUIDSGID=yes` with `cp -R src/. dst/`, where `src/sub` is setgid (inherited from a 2750 parent), fails with `cannot create directory 'dst/./sub': Operation not permitted`. `--no-preserve=mode` and `--no-preserve=all` fail the same way, because GNU cp still passes the source's special bits to `mkdir`. Without the property, the copy succeeds.
- systemd's filter refuses mode arguments carrying S_ISUID/S_ISGID to `mkdir`, `chmod` and `open(O_CREAT)`. Clearing the bit with `chmod 0750` is allowed.
- **Decision**: no setgid on `seed/`, and `seed()` chmods what it creates. Both are needed: the module rule, and the code itself so it does not depend on the host's mode.

## Why it regressed
The runner's `main()` recreates `seed/` as 0750. Activations after its last start (#1998 at 20:14 UTC Dec 11) ran tmpfiles, and the `d … 2750` rule re-applied setgid to the existing folder. The runner was not restarted (`restartIfChanged = false`, and converge restarts only on a package change). chris-buyer-requests had passed at 15:51, before that.

## /etc/bashrc
Bash's `run_startup_files` sources `SYS_BASHRC` for a non-interactive `-c` shell when stdin is a network connection (`isnetconn`, and a UNIX socketpair counts) and `SHLVL < 2`. libuv's stdio pipes are socketpairs. `--norc` (`no_rc`) skips this branch entirely. A `/dev/null` stdin also avoids it.
- **Decision**: do both.

## check_status
Checks run in `scratch/check`. The 00:23 UTC check for 4920568a was progressing normally (`ci/check-teemay-app.sh` exited 0). "not checked yet" was the 180 s quiet period. No change is needed.
