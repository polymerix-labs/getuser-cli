# Exit codes and output modes — the machine contract (SWE-75)

Every command follows the same rules. Nothing decorative ever reaches
stdout: the human story lives on stderr, stdout is for machines.

## Modes — discover, product, learn

| invocation                      | behavior |
|---|---|
| TTY, no flags                   | follows live: persisted render first, then events, fixed footer |
| `--once`                        | finite render from persisted data, exits 0 |
| `--live`                        | explicit follow — even piped |
| piped, no `--live`              | finite render (a pipe never animates) |
| `--json`                        | exactly one JSON document on stdout, exits 0 |
| `--live --json`                 | one `{"type":"snapshot",…}` line, then one `{"type":"event","cursor":N,"event":{…}}` per line |
| `--once --live`                 | rejected **before any network access**, exit 2 |

Following never affects the server-side work: closing the terminal,
`q`, Ctrl+C — none of these stop a scan, an analysis or a learning pass.
Reconnections resume at the persisted cursor (`Last-Event-ID`), dedupe
by stable event `uid`, and never erase the current view. A rights
refusal (401/403) stops the consumer immediately — it never loops.

## Exit codes

| code | meaning |
|---|---|
| 0    | success — including `q` / clean end of a follow session |
| 2    | usage error: unknown command, contradictory flags (`--once --live`), missing argument |
| 3    | session or permission: token expired (dropped — next run signs in again), access refused |
| 4    | conflict or not found: the target doesn't exist or the state doesn't allow the transition |
| 5    | service or network failure: unreachable API, unexpected error |
| 130  | Ctrl+C (SIGINT) in a non-interactive context |

## Environment

| variable           | effect |
|---|---|
| `NO_COLOR`         | no ANSI color — verified escape-free in the PTY proof |
| `GETUSER_NO_MOTION`| no spinner animation, ever |
| `CI`               | implies no motion |
| `GETUSER_API`      | API base override (development) |

The PTY proof harness (`scripts/pty_proof.py`) captures the real
terminal at widths 48/80/120: footer integrity, q-restoration, color
and motion suppression, incremental rendering, piped termination
durations.
