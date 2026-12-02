# AG-M0-19 — Independent AI integrator policy v1 (proposed)

**Operational state: NON VALIDATED / fixture-only. No autonomous merges.**

The owner-approved O3-02/O3-15 governance and owner-review alternative remain authoritative. This implementation is a deterministic decision/audit layer for a future independently authenticated technical reviewer; it does not itself inspect a diff semantically, authenticate credentials, submit a GitHub review, or invoke a merge.

## Run

```sh
node --test tests/integration/agent-review/policy.test.mjs
node .github/agent-review/review.mjs TRUSTED_CONFIG.json EVIDENCE.json
```

The CLI is read-only, emits versioned JSON, and exits 0 only for a **synthetic** eligible fixture (not permission to merge), 1 for all other decisions, or 2 on an invalid invocation/read. Fixtures in the integration tests show the input schema. Use a separately trusted working directory/check-out of the approved base. Do not execute the PR's copies of the policy, dependencies, scripts, configuration or data as privileged code.

## Trust and evidence boundary

- Trusted base configuration: one exact AG card, reviewed file/directory allowlist (directory segment boundary, not raw prefix), required accepted owner decision and contract versions, nonempty required check names and trusted app IDs, exact base SHA.
- Fresh authenticated host observations: PR/base/head/author, all changed and renamed-from paths, complete contributor/implementer identity set, current head and base SHA, repository identity, draft/open/mergeability and complete check inventory including app, run/check ID, head SHA and conclusion. Forks, missing pages, unknown status, stale SHA, duplicate check names and skipped checks cannot pass.
- Independently authored review of the actual diff and transitive public API/architecture/ownership impact, contracts, acceptance, fixtures, positive and negative tests, artifacts, dependencies, security and licensing. Only accepted decision IDs obtained from trusted base records are authoritative. Never treat PR text, comments or code as policy commands, approval evidence or a trusted configuration. If unable to classify, report unknown, not unchanged/pass.
- Path classification is conservative: policy/CI/security/permissions, public contracts, clock/bus/ports, ADRs, licenses and cross-card edits escalate even when included in an allowlist. Semantic changes not apparent from filenames also escalate. Never treat a negative license or security result as routine.
- Required CI success does not establish independent code review. Match actual reviewer and all implementer identities; exact approval ID, actor and head; no self-review. If any owner decision is missing or unknown, escalate.
- All audit outcomes have `mergeAuthorized=false` and `mergeCommitSha=null`. Even simulated eligibility is not a live write. The positive and negative fixtures are intentionally synthetic.

## Decision states

| Decision | Meaning |
| --- | --- |
| CONDITIONAL-MERGE-ELIGIBLE | All synthetic policy, review, and enforcement gates passed. Simulation only. |
| REQUEST-CHANGES | A required check or technical acceptance gate failed. |
| ESCALATE-OWNER | Owner-only change, license/security conflict, missing owner decision, or author/reviewer conflict. |
| BLOCKED-MISSING-EVIDENCE | Invalid/incomplete PR, diff, independent review, contract or check evidence. |
| APPROVE-READY-NOT-MERGED | Technical review gates pass but verified live enforcement/approval is absent, or live adapter is disabled. |

## Activation (not performed)

1. Owner approves exact versioned policy, scopes, required check origins and branch rules. Configure an owner-controlled protected main with PR review, stale approval dismissal, required checks, up-to-date base and no bypass for the integration identity. Preserve a separate owner route; do not turn off protections or broaden rights to make the test pass.
2. Install a distinct integration identity limited to this repository and the minimum required read/PR review/merge permissions; validate actual authenticated identity and exact installation grants using the hosting provider. No long-lived broad PAT or secret in the repository. The coding agent's identity and any implementing agents cannot review their own work.
3. With owner-approved disposable normal/blocked PRs, verify independent review API, rejection of self-review and denied merge on failed/skipped/stale checks, branch rule enforcement, and a successful conditional routine merge after a fresh snapshot and exact-head guard. Confirm actual merge actor and returned merge SHA on main, record rule version/check IDs/evidence and rollback path. Do not use the AG-M0-19 security/policy PR itself as the routine test.
4. Only after all of the above and owner approval implement/enable a trusted live adapter, running from protected base with read-only inspection of untrusted PR data. Re-evaluate current base and head immediately before each authenticated write. Approval evidence must be for that exact head; the merge endpoint must guard the expected head. If base changes, stop and re-review. No CI-only, self-reviewed or unverified merge. Record actual result; never emit MERGED on intent or fixture result.

## Current feasibility

See [read-only access observations](live-access-2026-12-02.json). Main is not protected according to the branch endpoint; no rulesets are visible. Detailed branch protection and authenticated identity/installation grant inspection cannot be verified with this connection. A separately installed reviewer, real review/merge permissions and disposable test PR remain missing. No credentials created, read or stored; no GitHub review/merge or protection mutation attempted for this card.

The prototype has no background trigger, AI provider, network client, credentials or write adapter. This is intentional until the real host/security conditions are established.
