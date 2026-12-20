# Command inventory and migration table — SWE-91

The public contract is bare `getuser` plus `discover`, `inbox`, `learn`,
`product`, `progress`, `sdk`, `validate`, `notifications`, `share`,
`logout`, `-h/--help` and `-v/--version`. Bare `getuser` accepts only
`--json` and `--url <http(s)-url>`.

The inventory below covers the 31 original command names plus the two new
public names `learn` and `sdk`. Rows marked public are the current
contract. Rows marked transitional are outside that contract: they
remain reachable only so existing scripts do not silently break, are hidden
from global help and from "what's next" suggestions, print their migration
context on stderr before execution, and must never be presented as delivered
public capabilities. After withdrawal, invoking a retired name must fail
locally with the migration note — never fall back to a list, never mutate.

| Command | Destination | Status | Current limits | Withdrawal criterion | Migration example |
|---|---|---|---|---|---|
| `discover` | `discover` | public contract | demand qualification is limited by connected sources and product evidence | not applicable — removal only through a future explicit public-contract migration | `getuser discover --json` remains `getuser discover --json` |
| `inbox` | `inbox` | public contract | interactive decisions are available; non-interactive review/approve/edit/cancel are temporarily unavailable because of a positional-routing regression | not applicable — removal only through a future explicit public-contract migration | `getuser inbox` remains the public interactive decision command; scripted approval becomes available only after the routing repair |
| `product` | `product` | public contract | profile reads and change history are available; manual capability correction is temporarily unavailable because the CLI/backend correction contract disagrees | not applicable — removal only through a future explicit public-contract migration | `getuser product --json` remains `getuser product --json` |
| `progress` | `progress` | public contract | score explanations depend on available attribution and measurement | not applicable — removal only through a future explicit public-contract migration | `getuser progress --json` remains `getuser progress --json` |
| `validate` | `validate` | public contract | current validation is local only; remote comparison is explicitly unavailable | not applicable — removal only through a future explicit public-contract migration | `getuser validate --json` remains `getuser validate --json` |
| `notifications` | `notifications` | public contract | digest delivery proof depends on the backend notification transport | not applicable — removal only through a future explicit public-contract migration | `getuser notifications --json` remains `getuser notifications --json` |
| `share` | `share` | public contract | public-page revocation depends on the backend share contract | not applicable — removal only through a future explicit public-contract migration | `getuser share` remains `getuser share` |
| `logout` | `logout` | public contract | clears only the local CLI token, never server-side project state | not applicable — removal only through a future explicit public-contract migration | `getuser logout` remains `getuser logout` |
| `learn` | `learn` | public replacement name | continuous attribution is still being completed under SWE-81 | not applicable — this is the destination, not a legacy adapter | `getuser insights --json` → `getuser learn --json` |
| `sdk` | `sdk` | public replacement name | installation and activation states depend on real SDK events | not applicable — this is the destination, not a legacy adapter | `getuser instrument --json` → `getuser sdk --json` |
| `login` | first bare `getuser` run | transitional compatibility | only starts the same device sign-in; it is not a separate product flow | after first-run onboarding parity is proven end-to-end | `getuser login` → `getuser` |
| `init` | bare `getuser` or `getuser --url` | transitional compatibility | the old interview is not the canonical setup and must never overwrite an existing file | after automatic linking, validation and resume parity are proven | `getuser init --url https://github.com/acme/app` → `getuser --url https://github.com/acme/app` |
| `onboard` | first bare `getuser` run | transitional compatibility | redundant with automatic server-driven resume | after every onboarding step resumes correctly from the bare entrypoint | `getuser onboard` → `getuser` |
| `release` | release integrations plus `getuser product` | transitional compatibility | manual declaration is not functional proof of a delivered capability | after release-event correlation and functional proof are verified | `getuser release 1.4.0` → connect the release integration, then run `getuser product` |
| `insights` | `learn` | transitional alias | exact rename only; no behavioral difference | after the public `getuser learn` contract and packaged parity are verified | `getuser insights --json` → `getuser learn --json` |
| `instrument` | `sdk` | transitional alias | exact rename only; no behavioral difference | after the public `getuser sdk` contract and packaged parity are verified | `getuser instrument --json` → `getuser sdk --json` |
| `users` | `learn` | transitional compatibility | old usage tables are only a partial projection of attribution and activation | after the learn view demonstrates the same answers with honest unknowns | `getuser users --json` → `getuser learn --json` |
| `threads` | `inbox` | transitional compatibility | legacy approval flags do not expose the full review-edit-cancel decision loop; the scripted inbox replacement is temporarily unavailable because of a positional-routing regression | after inbox action parity is verified on the installed binary | `getuser threads --approve act_1` remains transitional; target after repair: `getuser inbox approve act_1 --yes` |
| `today` | bare `getuser` brief | transitional compatibility | separate time-budget view duplicates the brief and can disagree with it | after the brief owns the same budget, tasks and explanations | `getuser today --minutes 30` → `getuser` |
| `tasks` | bare `getuser` brief | transitional compatibility | task action integration in the brief is incomplete; this command remains explicit compatibility | after brief task action parity is demonstrated without legacy routing | `getuser tasks tsk_1 done --reason fixed` → open bare `getuser` and act on the listed task when available |
| `live` | contextual live activity in `discover` and engine views | transitional compatibility | a global run list does not expose the engine-specific state machine | after contextual live/footer parity is shipped | `getuser live --json` → `getuser discover --live --json` where discovery is the subject |
| `report` | `learn` | transitional compatibility | old report is a partial result projection, not the continuous attribution view | after learn covers the same outcomes and their evidence | `getuser report --json` → `getuser learn --json` |
| `evidence` | `product`, `inbox` and `learn` contextual evidence | transitional compatibility | direct evidence operations are lower-level than the public decision surfaces | after evidence is attached and verifiable in the relevant views | `getuser evidence show ev_1` → inspect the related claim in `getuser product` |
| `connect` | console connection flow | transitional compatibility | OAuth console connection exists, but key-based console forms are unavailable in this version and the CLI cannot prove effective provider permissions | after console connection and permission parity is proven | `getuser connect reddit` → open the OAuth connection flow in the console |
| `connections` | console connection state | transitional compatibility | read-only legacy projection; console management is incomplete for key-based providers in this version | after the console exposes the same state plus effective permissions | `getuser connections --json` → inspect connections in the console |
| `credits` | console wallet | transitional compatibility | console wallet management is unavailable in this version; wallet operations are financial controls and are not part of the public terminal brief | after console wallet parity and spending safeguards are proven | `getuser credits --json` remains transitional; target after console wallet parity: inspect the wallet in the console |
| `pause` | console plus contextual pause controls | transitional compatibility | console visibility is incomplete; global pause exists but must also be visible and reversible where work is controlled | after console pause parity and worker effect are proven | `getuser pause` remains transitional; target after console parity: pause the project in the console |
| `resume` | console plus contextual resume controls | transitional compatibility | console visibility is incomplete; global resume exists but must also be visible and reversible where work is controlled | after console resume parity and worker effect are proven | `getuser resume` remains transitional; target after console parity: resume the project in the console |
| `network` | opt-in Network controls in the console | transitional compatibility | experimental consent flow; never a public brief suggestion | after Network console parity, reversibility and measured counters are proven | `getuser network --json` → open Network in the console after explicit opt-in |
| `portfolio` | multi-project console | transitional compatibility | experimental multi-project comparison; never a public brief suggestion | after comparable multi-project metrics are proven in the console | `getuser portfolio --json` → open the multi-project console |
| `placements` | console and contextual paid offers | transitional compatibility | sandbox-only commercial flow; never a public brief suggestion and never implicit spend | after quote, consent, budget and delivery proof are verified in the console | `getuser placements --json` → review the placement opportunity in the console |
| `plan` | inbox decisions | transitional compatibility | the old plan workflow is retired and is not the continuous distribution model | after active legacy plans are drained and inbox parity is verified | `getuser plan --json` → review the corresponding decision in `getuser inbox` |
| `launch` | inbox approval of the exact reviewed draft | transitional compatibility | retired plan publishing path; approval must not bypass revision review; the scripted inbox replacement is temporarily unavailable because of a positional-routing regression | after active legacy plans are drained and inbox approval parity is verified | `getuser launch pl_1 --yes` remains transitional; target after repair: `getuser inbox approve act_1 --yes` for the reviewed action |

Renames with identical behavior are registry aliases: `insights` → `learn`
and `instrument` → `sdk`. All other rows are compatibility behavior, not
proof that the replacement has reached parity. The withdrawal criteria are
therefore part of the contract, not documentation decoration.
