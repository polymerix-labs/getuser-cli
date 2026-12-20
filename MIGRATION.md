# Command migration table — SWE-91

The public contract is `getuser`, `discover`, `inbox`, `learn`, `product`,
`progress`, `sdk`, `validate`, `notifications`, `share`, `logout` plus
`-h/--help` and `-v/--version`. Everything below is a **transitional**
entry: reachable for existing scripts, hidden from help, always announced
on stderr, never promoted. Removal happens only when the replacement is
demonstrated (see each ticket).

| Legacy command | Destination | Status | Withdrawal criterion |
|---|---|---|---|
| `init`, `onboard`, `login` | first bare `getuser` run | transitional | onboarding parity proven end-to-end (SWE-87) |
| `release` | automatic ship detection | transitional | SWE-72 verified on real integrations |
| `plan`, `launch` | retired workflow → Inbox | transitional | no active legacy plans remain |
| `threads` | `inbox` | transitional | inbox action parity (SWE-79) |
| `today`, `tasks` | bare `getuser` brief | transitional | brief action parity (SWE-82) |
| `live` | contextual activity in views | transitional | SWE-75 footer shipped |
| `report`, `users`, `insights` | `learn` | transitional | learn view parity (SWE-81) |
| `instrument` | `sdk` | transitional | alias only — same handler |
| `evidence` | `product`, `inbox`, `learn` | transitional | evidence attached in views (SWE-77/79/81) |
| `connect`, `connections` | console | transitional | console connection parity (SWE-85) |
| `credits` | console | transitional | console wallet parity (SWE-85) |
| `pause`, `resume` | console + contextual controls | transitional | stop-path parity proven (SWE-85) |
| `portfolio` | console multi-project | transitional | SWE-86 |
| `placements` | console, contextual paid offers | transitional | SWE-85; refusal without mutation when removed |
| `network` | console, experimental opt-in | transitional | SWE-86; refusal without mutation when removed |

Renames with identical behavior: `insights` → `learn`, `instrument` → `sdk`
(registry aliases, same handler).

After withdrawal, invoking a retired name must fail locally with the
migration note — never fall back to a list, never mutate (SWE-89).
