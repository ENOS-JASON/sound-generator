# M0 — foundation agent work orders

**Scope:** synthetic observability plus frozen public contracts, not production engine features. These work orders are independently assignable; where a legacy roadmap bullet bundled multiple responsibilities it is explicitly split into letter-suffixed cards. Each card must follow [handoff rules](../30-agent-handoff-contracts-and-decisions.md), [audit](../29-plan-audit-and-gap-register.md) and [G0 gates](../31-integration-gates-and-support-matrix.md).

**Shared fixture input:** `tests/fixtures/golden/mock-run/` represents a seeded synthetic oscillator physics run with ordered events, known sample frame mappings and controlled audio tone. If absent, prerequisite is blocked; do not invent competing schema.

### AG-M0-01

- [x] **AG-M0-01 COMPLETE** — owner-reviewed and merged [PR #1](https://github.com/ENOS-JASON/sound-generator/pull/1) by `ENOS-JASON`, verified merge `394b5228cbf9dc0c51a0c3a935458f88a9c97085`; required CI [44309782838](https://github.com/ENOS-JASON/sound-generator/actions/runs/44309782838) passed; all applicable acceptance checks above are supported. Post-merge tracking reconciled under [owner review policy](../decisions/OWNER-PR-REVIEW-POLICY-2026-11-18.md).

**Approved Round 2 requirement:** Start with **owner-approved Svelte + Vite and hash routing** on GitHub Pages; pin a compatible Svelte/router version and present major state-library choices for owner review. Add `/#/drive` navigation fixture; a history-route-only app cannot pass. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Initialize Vite + TypeScript app, strict types, lint/format/typecheck and test runner.

**This agent delivers:** Root package scripts, **owner-approved Svelte + Vite** with strict TypeScript, test/lint/formatter config. Propose router/state conventions for owner approval before freezing the rest of ADR-002.

**Prerequisites:** No earlier code; the owner approved Svelte + Vite in [Round 1](../decisions/USER-APPROVED-ROUND-01.md), while router/store subchoices still need approval before dependent agents. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `package.json, lockfile, vite.config.ts, tsconfig, src/app shell skeleton`. Avoid editing other task owners' contracts.
**Required references:** [01](../01-architecture.md), [26](../26-multipage-ui-and-floating-widgets.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-01** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** foundation implemented within AG-M0-01 owned area; no earlier task prerequisite. Owner accepted ADR-002 on 2026-11-18 (four choices recorded in `plan/decisions/ADR-002.md`); CI evidence: [44308478199](https://github.com/ENOS-JASON/sound-generator/actions/runs/44308478199).
- [x] Clean install — GitHub Actions run 44308222186: `npm ci --no-audit --no-fund` passed (156 packages from committed lockfile).
- [x] typecheck, unit test and static build pass — GitHub Actions run 44308222186: typecheck 0 errors/warnings; 3 tests passed; Vite production build succeeded.
- [x] base path is not hard-coded in components. Hash-only hrefs are defined in `src/app/routing.ts`; the Pages base is configured in `vite.config.ts` and tested with alternate-base fixture.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent). See `tests/routing.test.mjs`, `tests/fixtures/hash-route-cases.json`, and `plan/agents/reports/AG-M0-01.md` in PR #1.
- [x] **Positive-path test/fixture:** passes with recorded command and actual result. See `tests/routing.test.mjs` and `plan/agents/reports/AG-M0-01.md` (3/3 node tests).
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result. See invalid hash cases in `tests/fixtures/hash-route-cases.json` and executed Node TAP output in handoff.
- [x] **CI + artifacts:** GitHub Actions run [44308222186](https://github.com/ENOS-JASON/sound-generator/actions/runs/44308222186) passed all applicable foundation checks; uploaded `ag-m0-01-dist` artifact 14428269976 and committed fixtures/handoff report. Browser/Pages smoke not claimed (AG-M0-02).
- [x] **Approval and verified merge:** owner-reviewed and owner-merged [PR #1](https://github.com/ENOS-JASON/sound-generator/pull/1) (GitHub `merged_by=ENOS-JASON`, verified merge SHA `394b5228cbf9dc0c51a0c3a935458f88a9c97085`). Owner confirmed personal review. Required CI [44309782838](https://github.com/ENOS-JASON/sound-generator/actions/runs/44309782838) succeeded; no separate GitHub review or AI approval needed under [current policy](../decisions/OWNER-PR-REVIEW-POLICY-2026-11-18.md).

### AG-M0-02

- [x] **AG-M0-02 COMPLETE** — owner-reviewed and merged [PR #2](https://github.com/ENOS-JASON/sound-generator/pull/2) by `ENOS-JASON`, verified merge `2e72c27361c54866ff14cab260f06228cfb7aa03`; required CI [44317405493](https://github.com/ENOS-JASON/sound-generator/actions/runs/44317405493) passed; all applicable acceptance checks above are supported. Post-merge tracking reconciled under [owner review policy](../decisions/OWNER-PR-REVIEW-POLICY-2026-11-18.md).

**Approved Round 2 requirement:** GitHub Pages must host `/sound-generator/#/...` hash links, including direct-link and refresh smoke tests without `history` rewrites. CI includes browser static-build and hash asset/AudioWorklet path checks. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Add GitHub Actions CI + Pages deployment, Vite base path, SPA fallback strategy (prefer hash routing if needed) and HTTPS smoke test.

**This agent delivers:** GitHub Actions test/build/Pages workflow and static route/asset strategy.

**Prerequisites:** `AG-M0-01`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `.github/workflows/, Vite deploy config`. Avoid editing other task owners' contracts.
**Required references:** [01](../01-architecture.md), [26](../26-multipage-ui-and-floating-widgets.md), [31](../31-integration-gates-and-support-matrix.md).
**Acceptance checklist — AG-M0-02** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** work limited to AG-M0-02 build/Pages workflow, smoke fixture and report; consumes ADR-002 and merged AG-M0-01 code (PR #1, merge SHA `394b5228cbf9dc0c51a0c3a935458f88a9c97085`). AG-M0-01 COMPLETE tracking still unreconciled on `main`.
- [x] CI builds deployable artifact — [PR CI run 44315805900](https://github.com/ENOS-JASON/sound-generator/actions/runs/44315805900) ran `npm ci`, `npm run check`, Vite build and uploaded `ag-m0-02-static-site` artifact `14431593642`. Actual Pages upload is restricted to `main` and pending merge.
- [x] verify nested /sound-generator/ path and hash route on HTTPS preview — [run 44315805900](https://github.com/ENOS-JASON/sound-generator/actions/runs/44315805900): headless Chromium over local self-signed HTTPS rendered `#/drive` twice, `#/diagnostics`, `#/settings`; checked production `/sound-generator/assets/` paths.
- [x] no credential required by browser. CI Chromium fresh anonymous profiles loaded HTTPS preview without token/cookie; public anonymous access remains pending deploy and is separately checked by `tests/pages-smoke.mjs live`.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent). See `tests/pages-smoke.mjs`, `plan/agents/reports/AG-M0-02.md` and PR #2.
- [x] **Positive-path test/fixture:** [PR CI 44315805900](https://github.com/ENOS-JASON/sound-generator/actions/runs/44315805900) `node tests/pages-smoke.mjs static` and `https` passed nested asset loading and positive browser hash routes, including repeat-load.
- [x] **Negative/invalid-path test/fixture:** [PR CI 44315805900](https://github.com/ENOS-JASON/sound-generator/actions/runs/44315805900) verified `#/missing` renders `Unknown route` and nonhash `/sound-generator/drive` is HTTP 404 (no history rewrite).
- [x] **CI + artifacts:** [post-merge main Actions run 44317405493](https://github.com/ENOS-JASON/sound-generator/actions/runs/44317405493) passed locked install, full check/build, static asset and HTTPS browser smoke; uploaded Pages artifact, deployed public site, and passed anonymous public HTTPS route/asset smoke. PR [44316133945](https://github.com/ENOS-JASON/sound-generator/actions/runs/44316133945) passed, plus handoff/fixtures.
- [x] **Approval and verified merge:** owner-reviewed and owner-merged [PR #2](https://github.com/ENOS-JASON/sound-generator/pull/2) (GitHub `merged_by=ENOS-JASON`, verified merge SHA `2e72c27361c54866ff14cab260f06228cfb7aa03`). Owner confirmed personal review. Required CI [44317405493](https://github.com/ENOS-JASON/sound-generator/actions/runs/44317405493) succeeded; no separate GitHub review or AI approval needed under [current policy](../decisions/OWNER-PR-REVIEW-POLICY-2026-11-18.md).

### AG-M0-03

- [x] **AG-M0-03 COMPLETE** — all scoped acceptance items, tests and integration checks passed; owner-authorized [PR #4](https://github.com/ENOS-JASON/sound-generator/pull/4) merged by `ENOS-JASON` (SHA `7ac235c4f5acf77ecdb701b2cb6011da2b752f72`), [PR CI 44349036872](https://github.com/ENOS-JASON/sound-generator/actions/runs/44349036872) and [main CI 44372268856](https://github.com/ENOS-JASON/sound-generator/actions/runs/44372268856) passed; completion recorded post-merge.

**Approved Round 3 acceptance:** First runnable I4 presets are **two editable vehicle graphs**, carb/mechanical/no-ECU factory selection and EFI/ECU alternative (final published examples delivered by `AG-M1-12`). Do not turn factory default into a hardcoded override of the user-selected IndexedDB workspace. See [owner-approved Round 3](../decisions/USER-APPROVED-ROUND-03.md).

**Approved Round 2 requirement:** Schema fixtures must instantiate **two distinct I4 controller paths**, carburetor+mechanical distributor with **no ECU** and EFI+ECU. Reject mixed controllers, ECU-only maps under mechanical mode and missing starter/manual/load relationships. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Define SI units, deterministic PRNG, versioned engine/event schema, import validation and demo preset.

**This agent delivers:** Canonical v2 VehicleDefinition/manifest+SI units/seeded RNG and JSON parsing fixtures; record ADR-003.

**Prerequisites:** `AG-M0-01`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/, tests/fixtures/contracts/`. Avoid editing other task owners' contracts.
**Required references:** [09](../09-data-contracts.md), [14](../14-modular-typescript-platform.md), [22](../22-guided-vehicle-configurator.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-03** (checked items verified by [PR #4](https://github.com/ENOS-JASON/sound-generator/pull/4) and [CI run 44348788980](https://github.com/ENOS-JASON/sound-generator/actions/runs/44348788980), which passed 12/12 Node tests, typecheck, lint, Prettier, build and HTTPS Chromium smoke):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Valid v2 and invalid/unknown version imports
- [x] exact unit conversions
- [x] deterministic seeded sequence
- [x] v1 migration disposition documented.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner authorized merge; GitHub confirms [PR #4](https://github.com/ENOS-JASON/sound-generator/pull/4) merged by `ENOS-JASON` at `7ac235c4f5acf77ecdb701b2cb6011da2b752f72`. Required [PR CI 44349036872](https://github.com/ENOS-JASON/sound-generator/actions/runs/44349036872) and merged [main CI 44372268856](https://github.com/ENOS-JASON/sound-generator/actions/runs/44372268856) passed. ADR-003 accepted by owner approval/merge; no separate Markdown edit required of owner.

### AG-M0-04

- [x] **AG-M0-04 COMPLETE** — all acceptance and positive/negative tests passed; owner authorized [PR #6](https://github.com/ENOS-JASON/sound-generator/pull/6) merge via connected GitHub account `ENOS-JASON`; verified SHA `c13aa946156c8965870c8653ddae881d90531561`, passing [final PR CI 44380519361](https://github.com/ENOS-JASON/sound-generator/actions/runs/44380519361); completion reconciled after merge.

**Roadmap source:** Define strict TypeScript component/port graph contracts, factories/capability registry, typed power/energy sign conventions, bank/cylinder geometry for 1–12 cylinders and technology fidelity status (see [14–20](../14-modular-typescript-platform.md)).

**This agent delivers:** Physical port and capability registry types, typed compatibility graph, signs and support tier.

**Prerequisites:** `AG-M0-03`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/ports, src/core/physics-ports, tests/fixtures/contracts`. Avoid editing other task owners' contracts.
**Required references:** [14](../14-modular-typescript-platform.md), [17](../17-transmissions-drivetrains-and-wheels.md), [20](../20-torque-power-load-and-energy.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-04** (evidence for checked items: [PR #6](https://github.com/ENOS-JASON/sound-generator/pull/6), [final PR CI 44380519361](https://github.com/ENOS-JASON/sound-generator/actions/runs/44380519361), 18/18 Node tests, strict TS/lint/Prettier/build/HTTPS Chromium smoke):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Reject mismatched units/directions, orphan port, impossible topology
- [x] torque sign/energy cancellation unit tests.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** owner expressly authorized merge of [PR #6](https://github.com/ENOS-JASON/sound-generator/pull/6); GitHub reports `merged=true`, `merged_by=ENOS-JASON`, merge SHA `c13aa946156c8965870c8653ddae881d90531561`. Owner-only shared TypeScript public contracts and ADR-008 were included; [final PR CI 44380519361](https://github.com/ENOS-JASON/sound-generator/actions/runs/44380519361) succeeded with 18/18 Node tests, typecheck/lint/format/build and HTTPS Chromium smoke.

### AG-M0-05

- [x] **AG-M0-05 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define independent controller, intake/induction, engine-family, transmission/differential, electrical and audio/renderer model interfaces before concrete implementations.

**This agent delivers:** Stable interfaces for engine/control/induction/transmission/electrical/renderer/audio plugins; no full engine code.

**Prerequisites:** `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/component interfaces and tests/fixtures`. Avoid editing other task owners' contracts.
**Required references:** [14](../14-modular-typescript-platform.md), [15](../15-engine-families-and-presets.md), [16](../16-intake-induction-and-exhaust.md), [17](../17-transmissions-drivetrains-and-wheels.md), [18](../18-electrical-control-generations-and-tunes.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-05** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Instantiate mock providers by registration
- [x] reject missing declared capabilities
- [x] no hidden global singleton.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified merge and evidence (2026-11-19):** Project owner explicitly authorized merging; [PR #7](https://github.com/ENOS-JASON/sound-generator/pull/7) merged on `main` by GitHub account `ENOS-JASON` (merge commit `22258d8ba14686db50e1c8d55b30e96a2a7b378c`). [Final PR CI run 44528904531](https://github.com/ENOS-JASON/sound-generator/actions/runs/44528904531) passed full typecheck, lint, formatting, 22/22 tests, build and Chromium HTTPS/hash-route checks. Only mock-facing model interfaces were completed; physical solver integration remains later work.

### AG-M0-06

- [x] **AG-M0-06 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved Round 2 requirement:** The same field registry/validator must expose **both first-I4 controller alternatives** while hiding the other strategy's invalid fields. Test UI-derived and import-derived validity equality; no simultaneous carb+EFI controller without explicit supported component model. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Define a **step-by-step schema-driven wizard**: capability/field descriptors, step prerequisites, per-field conditional option/range/visibility providers, draft-state/undo policy and shared preset/graph validation; see [22](../22-guided-vehicle-configurator.md).

**This agent delivers:** Wizard step/field descriptors and single validator interface used by UI and import (no full wizard screen). Define quantity kind, canonical SI unit and permitted display-unit IDs for each numeric field, with stable field IDs usable by a **versioned quantity-default / per-stat override** preference resolver; independent metric/imperial choices must never change the SI source value. Unit preferences/storage themselves belong to AG-M0-18, not VehicleDefinition.

**Prerequisites:** `AG-M0-03`, `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/configurator, src/configurator/validation`. Avoid editing other task owners' contracts.
**Required references:** [09](../09-data-contracts.md), [22](../22-guided-vehicle-configurator.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-06** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Given mechanical vs ECU mock, valid fields/choices differ
- [x] bad imported hidden field fails
- [x] draft status is distinct.
- [x] Unit-field metadata and converters resolve independent power/torque/pressure choices; a mixed-unit fixture (e.g., hp, N·m, psi) roundtrips to identical SI values, and an incompatible unit ID or gauge/absolute mismatch is rejected.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.


**AG-M0-06 handoff evidence (PR [#8](https://github.com/ENOS-JASON/sound-generator/pull/8), CI [44757018423](https://github.com/ENOS-JASON/sound-generator/actions/runs/44757018423)):** Added schema-driven steps/conditional fields, shared v2 import/UI validation, reversible 32-entry draft undo, independent SI/display-unit boundary and explicit pressure basis. Focused tests `tests/configurator.test.mjs` (6 passing positive/negative), full `npm run check` (28/28 passing, typecheck/lint/Prettier/build) and HTTPS Chromium Pages smoke pass. Fixture components remain planned; structural validity is not physical runnability. No Builder UI or IndexedDB persistence (future cards). **Owner merger verified:** [PR #8](https://github.com/ENOS-JASON/sound-generator/pull/8) merged by `ENOS-JASON` on 2026-11-20, merge commit `70db81a732fd1183ba1b9e9f70c6076422bd564c`; [final passing PR CI #44757239452](https://github.com/ENOS-JASON/sound-generator/actions/runs/44757239452).**

### AG-M0-07

- [x] **AG-M0-07 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Specify bore/stroke/rod/compression geometry input contracts and derived cylinder/total displacement with SI conversion, plus verified equation/constraint tests.

**This agent delivers:** Bore/stroke/rod/compression SI type and a shared pure displacement/geometry calculation library.

**Prerequisites:** `AG-M0-03`, `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/core/geometry, src/contracts/geometry`. Avoid editing other task owners' contracts.
**Required references:** [02](../02-physics-model.md), [15](../15-engine-families-and-presets.md), [20](../20-torque-power-load-and-energy.md), [22](../22-guided-vehicle-configurator.md).
**Acceptance checklist — AG-M0-07** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] 86 mm bore/stroke I4 displacement computed by pi/4 formula
- [x] mm/in roundtrip
- [x] negative/rod conflicts rejected.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**AG-M0-07 handoff evidence ([PR #9](https://github.com/ENOS-JASON/sound-generator/pull/9), [passing CI #44777634501](https://github.com/ENOS-JASON/sound-generator/actions/runs/44777634501)):** Added v2-compatible SI cylinder geometry types, pure area/swept/clearance/TDC/BDC and uniform-I1..I12 displacement derivation, slider-crank crank-angle volume and mean piston speed. Synthetic 86 mm I4 fixture, mm/in shared configurator conversion roundtrip and positive/negative physical constraints: `tests/geometry.test.mjs` (4/4 passing local test cases with equivalent test-only conversion stub; no stub committed). GitHub `npm run check` succeeded (typecheck, ESLint, Prettier, all unit tests and build); static Pages and Chromium HTTPS route smoke succeeded. No live physics, per-cylinder heterogeneity, deck/piston/valve clearance or production preset implied. **Owner-reviewed and merged:** [PR #9](https://github.com/ENOS-JASON/sound-generator/pull/9), merged by `ENOS-JASON` on 2026-11-23 at commit `509fbd299b31bf8f48512af9857c815310d3d41c`; final PR [CI #44777751167](https://github.com/ENOS-JASON/sound-generator/actions/runs/44777751167) passed (typecheck, ESLint, formatting, tests, build and Pages smoke). The merged code is verified in `main`; card COMPLETE is now checked.

### AG-M0-08

- [x] **AG-M0-08 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define configurable **reference-fidelity profile contracts** (Quick/Balanced/Detailed/Research), component solver capabilities, gas/metal/wall zone axes, step/CFL/stability tolerances and resource preflight; see [21](../21-adjustable-fidelity-multizone-reference-simulation.md).

**This agent delivers:** Versioned fidelity profile and component solver capability predicates; do not implement CFD.

**Prerequisites:** `AG-M0-03`, `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/reference, src/reference/contracts`. Avoid editing other task owners' contracts.
**Required references:** [05](../05-training-and-calibration.md), [21](../21-adjustable-fidelity-multizone-reference-simulation.md), [27](../27-high-fidelity-experiment-orchestration.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-08** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Validate quick/balanced/detailed model availability and cell budgets
- [x] unsupported solver rejected before job launch.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Merge verification:** [PR #10](https://github.com/ENOS-JASON/sound-generator/pull/10) merged on 2026-11-25 by GitHub actor `ENOS-JASON`, commit `c644395228255b6b92f3609136499d642973d849`; owner expressly authorized this merge in chat; final [PR CI 45186882880](https://github.com/ENOS-JASON/sound-generator/actions/runs/45186882880) passed; report [AG-M0-08](reports/AG-M0-08.md). No actual reference solver is claimed.

### AG-M0-09

- [x] **AG-M0-09 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Specify shared typed EventMap/CommandMap, event ownership, causation IDs, simulation tick/sample-frame clocks, subscriber API and bounded cross-thread transport contracts (see [11](../11-event-bus-and-messaging.md)).

**This agent delivers:** Canonical typed CommandMap/EventMap and serialized event envelope with total order; record ADR-004.

**Prerequisites:** `AG-M0-03`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/core/events, src/contracts/events, tests/fixtures/contracts`. Avoid editing other task owners' contracts.
**Required references:** [09](../09-data-contracts.md), [11](../11-event-bus-and-messaging.md), [24](../24-simulation-clock-and-time-scaling.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-09** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Two same-tick events retain stable sequence
- [x] aliases mapped explicitly
- [x] stale run discarded
- [x] domain vs diagnostic events separated.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified implementation evidence:** [PR #11](https://github.com/ENOS-JASON/sound-generator/pull/11), tested head `cc9ec5b9015bc23538f4ff119e493b4da72c89b7`, [passing PR CI #45633975802](https://github.com/ENOS-JASON/sound-generator/actions/runs/45633975802): `npm run check` passed (46/46 tests, including all seven event-contract tests, zero failures or skips; typecheck, lint, formatting and build). Static Pages asset validation and Chromium HTTPS hash-route/refresh smoke passed; PR build artifact uploaded. See [AG-M0-09 handoff](reports/AG-M0-09.md). ADR-004 and shared public contracts are accepted. Owner authorized approval and merge in chat; GitHub verifies merger `ENOS-JASON`, [PR #11](https://github.com/ENOS-JASON/sound-generator/pull/11), merge `5eaba74d7d1a257920e03a98a9e03bd9e268c2e5`, final [PR CI #45634586560](https://github.com/ENOS-JASON/sound-generator/actions/runs/45634586560) passed 46/46 tests, zero skipped or failed, typecheck, lint, format, build and Chromium HTTPS smoke. No real transport or solver placement is claimed.

### AG-M0-10

- [ ] **AG-M0-10 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Latest on-device evidence:** Windows 11 / i9-10900KF / 32 GB / GTX1080; `nvidia-smi` driver **582.78**, CUDA Version **13.0** (driver API, not compiler), and `nvcc` unavailable on current PowerShell PATH. The owner is willing to install the **specific compatible CUDA 12.x toolkit only if needed for an actual test**; do not preemptively replace display driver. See [hardware inventory](../decisions/OWNER-DEVELOPMENT-HARDWARE.md).

**Owner-reported primary benchmark hardware (2026-11-17):** Windows 11, **Intel Core i9-10900KF**, **32 GB RAM**, **GeForce GTX 1080**. NVIDIA driver described as latest supported, exact numeric version and CUDA installation unverified. Capture driver/browser/OS build on test day. Owner-provided machine is **not** automatically the proposed mid-range reference desktop for the published 3D/2D frame targets.

**Approved O3 implementation requirement (supersedes older provisional card language):** **O3-01 A — primary benchmark:** run equivalent physics in Worklet vs Worker on the user's **10th-gen Core i9 + GTX1080** desktop first (exact SKU/OS/driver still unknown). Record CPU/AudioWorklet clock/jitter/underruns under representative I4/starter/manual/road load, provide owner-visible comparison and **do not choose final solver placement without approval**. Mid-range render FPS reference hardware is a separate proposal owned by AG-M8-02. See [binding O3 decisions](../decisions/USER-APPROVED-O3-IMPLEMENTATION-DECISIONS.md) and [remaining verification](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Approved Round 2 requirement:** Owner approved **initial physical pitch-lowered slow-motion audio mode** (`slowMotionAudioMode='physical'`). Both modes and state/event invariants remain. Worklet-vs-Worker solver placement is accepted in [ADR-001](../decisions/ADR-001-physics-audio-ownership.md) after the primary desktop comparison and explicit owner approval. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Implement authoritative fixed-step **SimulationClock** with `timeScale` (including 0.05/0.1/0.25/0.5/1x), pause, tick/crank-angle/next-event stepping and exact physics-time <-> audio-sample mapping; mock simulation emits deterministic events and can be compared at different playback speeds.

**This agent delivers:** Deterministic sim tick and scaled audio-frame mapping, pause/resume/step and both audio-mode contracts; **benchmark equivalent AudioWorklet-owned and Worker-owned physics**, present evidence and obtain owner approval before freezing ADR-001. The default mode in ADR-005 is still open.

**Prerequisites:** `AG-M0-09`, `AG-M0-03`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/core/clock, src/testing/mock-solver`. Avoid editing other task owners' contracts.
**Required references:** [11](../11-event-bus-and-messaging.md), [24](../24-simulation-clock-and-time-scaling.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-10** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] 0.1x/1x produce identical mock physics event trace keyed by sim tick
- [x] step bounded
- [x] no duplicate firing on scale change.
- [x] Publish the eight equivalent primary desktop comparisons, report measured results and limitations, and obtain explicit owner approval of [ADR-001](../decisions/ADR-001-physics-audio-ownership.md). **Accepted 2026-12-01.**
- [ ] Remaining comparable jitter/CPU/latency/transport/browser performance measurements: Worklet compute/jitter, direct transport and end-to-end control/audio latency, CPU/memory/GC, physical output underruns and controlled visibility/suspension/representative load are unverified. Owner accepted the ownership decision with these limitations; do not claim that the missing measurements passed. Resolve with live implementation and AG-M2-04/05 and AG-M8-01/05 evidence.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Post-merge reconciliation (partial):** [PR #12](https://github.com/ENOS-JASON/sound-generator/pull/12) verified merged by `ENOS-JASON` at `f6e2bcfd00334bba0a3812d02530ef8fe2d4b611`. [CI 45651561290](https://github.com/ENOS-JASON/sound-generator/actions/runs/45651561290) passed 54 tests, typecheck, lint, formatting, build and Chromium Worker/AudioWorklet functional smoke. The deterministic trace, bounded step, scale change, positive/negative tests and committed [handoff](reports/AG-M0-10.md) are verified. Historical reconciliation before primary desktop evidence and owner selection. The following dated update supersedes the pending-ADR status.


**Decision/evidence reconciliation (2026-12-01):** Owner provided eight full (non-smoke) primary-desktop JSON comparisons, archived at [evidence](reports/evidence/AG-M0-10/2026-12-01/). All 8 pairs equivalent, 3,000 ticks/82 events; Worker 512 queue-underrun frames in two Worker-first 44.1 kHz runs, Worklet zero. Explicit owner approval recorded in [ADR-001 accepted](../decisions/ADR-001-physics-audio-ownership.md). Verified prior implementation merge and CI above; prerequisites AG-M0-03/09 complete. Scope, CI/artifact and approval evidence are reconciled for the delivered clock/benchmark fixture. The missing performance measurements are not passed; keep COMPLETE and roadmap parent unchecked. Ownership is resolved and does not prevent downstream implementation of the accepted boundary; live integration and applicable phase gates remain evidence-gated.

### AG-M0-11a

- [ ] **AG-M0-11a COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define per-component typed diagnostic/telemetry contracts (units/owner/clock/sampling), and implement `DiagnosticsHub`, `TelemetryRegistry`, bounded `TraceRecorder`, `ReplayController`, `ComparisonEngine` and reusable live graph services.

**This agent delivers:** Typed diagnostic channel schema and immutable projection registry; no direct UI callbacks from solver. Each physical channel exposes stable metric/channel ID, quantity kind, canonical SI unit and pressure basis where relevant, allowing AG-M3-08a to apply separate display-unit overrides without altering telemetry.

**Prerequisites:** `AG-M0-09`, `AG-M0-10`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/diagnostics/TelemetryRegistry.ts, DiagnosticsHub.ts`. Avoid editing other task owners' contracts.
**Required references:** [25](../25-core-diagnostics-recording-and-comparison.md), [09](../09-data-contracts.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-11a** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Mock channel reports unit, source, tick and bounded sample rate
- [x] invalid unit/unknown channel rejected.
- [x] Two valid pressure channels declare stable distinct IDs and compatible unit metadata for separate user overrides; invalid dimensional conversion or missing gauge/absolute basis is rejected, while source telemetry stays SI.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence:** [PR #13](https://github.com/ENOS-JASON/sound-generator/pull/13), [passing CI 45653762016](https://github.com/ENOS-JASON/sound-generator/actions/runs/45653762016), tested commit `3c2aa568acedb3964cde061ef7501cafea42f979`: `npm run check` passed 60/60 tests (six diagnostics tests), typecheck, lint, format and build; static and Chromium HTTPS smoke passed; build artifact 15042455474 uploaded. See [handoff](reports/AG-M0-11a.md). Scope remains partial because AG-M0-10 and live integration remain pending. Final [PR CI 45671185452](https://github.com/ENOS-JASON/sound-generator/actions/runs/45671185452) passed; GitHub verifies PR #13 merged by `ENOS-JASON` at `87b77c71fc4b390ba129b6cb58296be11fc2512a`. [Post-merge Pages run 45671313992](https://github.com/ENOS-JASON/sound-generator/actions/runs/45671313992) succeeded. The combined approval criterion and COMPLETE remain unchecked because required predecessor/integration evidence are outstanding; ADR-001 ownership subsequently accepted 2026-12-01. No roadmap promotion.

### AG-M0-11b

- [ ] **AG-M0-11b COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define per-component typed diagnostic/telemetry contracts (units/owner/clock/sampling), and implement `DiagnosticsHub`, `TelemetryRegistry`, bounded `TraceRecorder`, `ReplayController`, `ComparisonEngine` and reusable live graph services.

**This agent delivers:** Nonblocking bounded capture recorder of commands, events, time-scale and telemetry chunks.

**Prerequisites:** `AG-M0-11a`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/recording/TraceRecorder.ts`. Avoid editing other task owners' contracts.
**Required references:** [25](../25-core-diagnostics-recording-and-comparison.md), [09](../09-data-contracts.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-11b** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Mock run record starts/stops
- [x] overflow flags incomplete capture
- [x] no unbounded growth or source mutation.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence:** [PR #14](https://github.com/ENOS-JASON/sound-generator/pull/14) merged by `ENOS-JASON` under explicit owner authorization at `18b14d0e49bf0244bcda0c67080fe44178792b78`; [CI 45676378178](https://github.com/ENOS-JASON/sound-generator/actions/runs/45676378178) passed on `f96eaa2f4c30b4ee1fd73d52fef99914a4ed768c`: 64/64 tests (four recorder tests), typecheck, lint, format, build and Chromium HTTPS smoke; artifact 15052776274. See [handoff](reports/AG-M0-11b.md). Scope, combined approval and COMPLETE remain unchecked: upstream/live integration remains pending; ADR-001 ownership accepted 2026-12-01. No independent AI approval or roadmap promotion claimed.

### AG-M0-11c

- [ ] **AG-M0-11c COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define per-component typed diagnostic/telemetry contracts (units/owner/clock/sampling), and implement `DiagnosticsHub`, `TelemetryRegistry`, bounded `TraceRecorder`, `ReplayController`, `ComparisonEngine` and reusable live graph services.

**This agent delivers:** Replay and A/B numeric/event comparison engines over imported traces; no UI chart rendering.

**Prerequisites:** `AG-M0-11b`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/comparison/ReplayController.ts, ComparisonEngine.ts`. Avoid editing other task owners' contracts.
**Required references:** [25](../25-core-diagnostics-recording-and-comparison.md), [09](../09-data-contracts.md), [24](../24-simulation-clock-and-time-scaling.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-11c** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Replay same seed/commands matches mock state within fixture tolerance
- [x] mismatched schema rejected and event delta surfaced.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence:** [PR #15](https://github.com/ENOS-JASON/sound-generator/pull/15) merged by `ENOS-JASON` under explicit owner authorization at `57679e841a448e342d24a4f1caeea91cfd04fc50`; [CI 45687199482](https://github.com/ENOS-JASON/sound-generator/actions/runs/45687199482) passed on `7e045308f1a68711487c7b3f38966cc8162fc5be`: 68/68 tests (four comparison tests), typecheck, lint, formatting, build, static and Chromium HTTPS smoke; artifact 15057705216. See [handoff](reports/AG-M0-11c.md). Scope, combined approval and COMPLETE remain unchecked: predecessor/live integration remains pending; ADR-001 ownership accepted 2026-12-01. No independent AI approval or roadmap promotion claimed.

### AG-M0-11d

- [ ] **AG-M0-11d COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Define per-component typed diagnostic/telemetry contracts (units/owner/clock/sampling), and implement `DiagnosticsHub`, `TelemetryRegistry`, bounded `TraceRecorder`, `ReplayController`, `ComparisonEngine` and reusable live graph services.

**This agent delivers:** Read-only time-series graph data adapter (channels, units, cursor and downsample), no framework-specific view.

**Prerequisites:** `AG-M0-11a`, `AG-M0-11c`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/diagnostics/GraphInspector.ts`. Avoid editing other task owners' contracts.
**Required references:** [25](../25-core-diagnostics-recording-and-comparison.md), [26](../26-multipage-ui-and-floating-widgets.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-11d** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Mock RPM and synthetic level channel overlays
- [x] hidden/unsubscribed graph stops work and does not mutate physics.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence:** [PR #16](https://github.com/ENOS-JASON/sound-generator/pull/16) merged by `ENOS-JASON` under explicit owner authorization at `d28954107916e6ccfdd36ad2529c1da88843ca82`; [CI 45688061550](https://github.com/ENOS-JASON/sound-generator/actions/runs/45688061550) passed on `429741b47292f77706f25efb1fdb34f9c3048681`: 72/72 tests (four graph tests), typecheck, lint, formatting, build and Chromium HTTPS smoke; artifact 15057277408. See [handoff](reports/AG-M0-11d.md). Mock RPM is derived-state only; gap A26 and upstream/live integration remain pending. Scope, combined approval and COMPLETE remain unchecked; no independent AI approval or roadmap promotion.

### AG-M0-12

- [ ] **AG-M0-12 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved Round 2 requirement:** Synthetic audio-mode contract initializes `physical` for new sessions, emits traceable mode changes and keeps both modes type-safe; this card does not implement pitch-preservation DSP (`AG-M2-05`). See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Implement synthetic AudioWorklet source and meters with waveform and frequency spectrum display, source/event/audio-frame correlation and bounded optional raw audio capture, without blocking the worklet.

**This agent delivers:** Synthetic AudioWorklet stimulus, bounded feature frames and source/master meters; register and trace the two `slowMotionAudioMode` choices before full DSP implementation. Do not presume the Worklet is physics owner before benchmark/approval.

**Prerequisites:** `AG-M0-09`, `AG-M0-10`, `AG-M0-11a`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/audio/synthetic-worklet, src/audio/feature-bridge`. Avoid editing other task owners' contracts.
**Required references:** [03](../03-audio-synthesis.md), [12](../12-audio-gain-staging-and-mixer.md), [24](../24-simulation-clock-and-time-scaling.md), [25](../25-core-diagnostics-recording-and-comparison.md).
**Acceptance checklist — AG-M0-12** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Browser audio unlock and 0.1x/1x continuity
- [x] seeded sine/impulse FFT peak where expected
- [ ] no NaN/clip and deadline report. **2026-12-16 follow-up:** native Chromium callback timing is now measurable; local runs recorded zero nonfinite/clipped samples, but intermittent frame gaps and a 2.734 ms callback exceeding the 2.667 ms budget keep this criterion unchecked. See [handoff and evidence](reports/AG-M0-12.md#2026-12-16--native-chromium-callback-deadline-measurement-partial).
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence (2026-11-25):** [PR #17](https://github.com/ENOS-JASON/sound-generator/pull/17), authorized in the owner's sequential-merge instruction, merged by `ENOS-JASON` at `c6ccc340351f975c47b5f9add0b88bc125a445c1`. [PR CI 45688780503](https://github.com/ENOS-JASON/sound-generator/actions/runs/45688780503) passed strict typecheck, lint, formatting, 76/76 tests, build and actual Chromium HTTPS AudioWorklet smoke; artifact `15057178121`. Actual 48 kHz/1x and 44.1 kHz/0.1x runs reported 19,200/176,400 frames, expected FFT bins 20/2, one combustion impulse each, zero nonfinite/clipped samples, zero gaps and zero dropped features. Worklet timing API was unavailable (timedBlocks=0; timing/overruns null), so the combined deadline criterion remains unchecked. Production streaming, remaining performance validation and independent integration-review evidence remain pending; ADR-001 ownership accepted 2026-12-01; no COMPLETE or roadmap promotion. See [handoff](reports/AG-M0-12.md).

### AG-M0-13

- [ ] **AG-M0-13 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved O3 implementation requirement (supersedes older provisional card language):** **O3-11 C — ZIP first:** implement safe versioned ZIP recording/workspace snapshots now; **do not select Parquet or HDF5** until documented M6 study volume/query/streaming needs and owner-facing format decision. Preserve future adapter contracts. See [binding O3 decisions](../decisions/USER-APPROVED-O3-IMPLEMENTATION-DECISIONS.md) and [remaining verification](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Approved Round 3 acceptance:** Preserve **ZIP trace recording** as default portable data container and support **optional ZIP workspace snapshots** with separate manifest/type, including IndexedDB selected I4/controller/mix/calibration/listener metadata; do not imply IndexedDB itself can store unlimited research data. See [owner-approved Round 3](../decisions/USER-APPROVED-ROUND-03.md).

**Approved Round 2 requirement:** The default portable recording must be a **validated ZIP archive** with versioned JSON manifest, typed binary chunks, checksums, commands, events and optional **generated** output audio. Add corrupt/oversize ZIP tests; optional Parquet/HDF5 offline research is outside this card. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Implement export/import of a versioned portable recording (component/preset/solver/seed/time-scale/event/telemetry/audio metadata), validation/checksum checks, deterministic re-run and A/B difference curves; confirm a synthetic baseline can be recorded and compared before physical engine work.

**This agent delivers:** Portable trace bundle export/import codec with checksum, schema/version and import security; record ADR-006.

**Prerequisites:** `AG-M0-11b`, `AG-M0-11c`, `AG-M0-12`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/recording/io, tests/fixtures/imports`. Avoid editing other task owners' contracts.
**Required references:** [09](../09-data-contracts.md), [25](../25-core-diagnostics-recording-and-comparison.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-13** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Export a synthetic session, import and compare it
- [x] tampered checksum, oversize and unknown version must be rejected.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence (2026-11-25):** [PR #19](https://github.com/ENOS-JASON/sound-generator/pull/19), [passing CI 45708070698](https://github.com/ENOS-JASON/sound-generator/actions/runs/45708070698) at `7656072a047dcbf7e4f544d63a8099ab06616412`: `npm run check` passed 83/83 tests (seven ZIP tests), typecheck, lint, formatting and build; existing Chromium HTTPS preview passed; build artifact `15066466219` uploaded. The Node 24 fixture verified the roundtrip, zero SI/event deltas, deterministic re-simulation, generated PCM, 1x/0.1x equivalence, incomplete status and CRC/SHA/version/size/security rejection. The browser preview did not exercise the ZIP codec itself. See [handoff](reports/AG-M0-13.md) and [proposed ADR-006](../decisions/ADR-006-trace-zip-v1.md). Scope, approval and COMPLETE remain unchecked: owner approval of ADR-006, live upstream integration, workspace schema and direct browser codec validation remain pending; no roadmap promotion.
**Post-merge reconciliation (2026-11-26):** [PR #19](https://github.com/ENOS-JASON/sound-generator/pull/19) verified merged by `ENOS-JASON` at `f8d7659cb4131b3557dfd734f62d3ef91ee8cd5a`; final [PR CI 45708266541](https://github.com/ENOS-JASON/sound-generator/actions/runs/45708266541) passed check/build, static and Chromium HTTPS preview. Owner-only ADR-006 acceptance is not inferred from the merge; direct browser codec, workspace and upstream integration remain pending. No COMPLETE or roadmap promotion.


### AG-M0-14a

- [ ] **AG-M0-14a COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved Round 3 acceptance:** Svelte hash-route runtime must restore a **versioned IndexedDB workspace** via `AG-M0-18`. The factory carb I4 is initial only with no valid saved choice. Do not initialize twice or reset a selected EFI when navigating. See [owner-approved Round 3](../decisions/USER-APPROVED-ROUND-03.md).

**Approved Round 2 requirement:** Implement Svelte hash pages `/#/drive`/`/#/diagnostics`/`/#/settings`; navigation or refresh must not create a second engine. No clean-history route dependency. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Implement **multi-page UI shell** (Dashboard, Drive, Diagnostics, Settings), expandable physics/audio/event menus, reusable draggable/hideable diagnostic widgets, route-independent simulation service, persistent widget layout and static Pages-compatible navigation.

**This agent delivers:** Persistent UI app shell with Dashboard/Drive/Diagnostics/Settings routes; one runtime across routes.

**Prerequisites:** `AG-M0-01`, `AG-M0-10`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/ui-shell/router, src/ui-shell/app-shell`. Avoid editing other task owners' contracts.
**Required references:** [26](../26-multipage-ui-and-floating-widgets.md), [01](../01-architecture.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-14a** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Navigate routes with mock running
- [x] simulationTick continues with no reset
- [x] GitHub Pages refresh/hash route works.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence (2026-11-26):** [PR #20](https://github.com/ENOS-JASON/sound-generator/pull/20) merged by `ENOS-JASON` under explicit owner authorization at `bf253a77ca91e84525c823929ae32a57c0441727`; final [CI 45833453408](https://github.com/ENOS-JASON/sound-generator/actions/runs/45833453408) passed 85/85 tests, typecheck, lint, formatting, build and Chromium HTTPS preview including actual reload. Mock tick continuity observed 125 → 225 → 325 → 350 → 450 → 475; pause and single-step passed; reload returned a paused fresh fixture at tick zero. Artifact `15124580396`. Post-merge [Pages run 45833598488](https://github.com/ENOS-JASON/sound-generator/actions/runs/45833598488) passed the build, deployment and anonymous HTTPS asset/route smoke. AG-M0-18 restore and live integration remain pending; ADR-001 ownership accepted 2026-12-01; scope, combined approval and COMPLETE remain unchecked, and parent roadmap is not promoted. See [handoff](reports/AG-M0-14a.md).


### AG-M0-14b

- [ ] **AG-M0-14b COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Roadmap source:** Implement **multi-page UI shell** (Dashboard, Drive, Diagnostics, Settings), expandable physics/audio/event menus, reusable draggable/hideable diagnostic widgets, route-independent simulation service, persistent widget layout and static Pages-compatible navigation.

**This agent delivers:** Expandable physics/audio/event debug panels and draggable/hideable widget registry; no actual vehicle editors.

**Prerequisites:** `AG-M0-14a`, `AG-M0-11a`, `AG-M0-11d`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/ui-shell/widgets, src/ui-shell/debug-panels`. Avoid editing other task owners' contracts.
**Required references:** [25](../25-core-diagnostics-recording-and-comparison.md), [26](../26-multipage-ui-and-floating-widgets.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-14b** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] One waveform and one mock RPM widget movable, hidden and restored
- [x] hidden chart sampling throttled
- [x] keyboard close works.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified fixture evidence (2026-11-26):** [PR #21](https://github.com/ENOS-JASON/sound-generator/pull/21) merged by `ENOS-JASON` under explicit owner authorization at `f4b5641b62e74817643dfd05bb587b2e58b31380`. [CI 45866814293](https://github.com/ENOS-JASON/sound-generator/actions/runs/45866814293) passed 87/87 tests, typecheck, lint, formatting, build, static and Chromium HTTPS smoke. Actual pointer drag of both widgets, hide/restore, unchanged hidden sampling counters, navigation and Escape close passed. Artifact `15139649343`. See [handoff](reports/AG-M0-14b.md). Live upstream clock/telemetry/audio integration and IndexedDB persistence remain pending; scope, combined approval and COMPLETE remain unchecked. No roadmap promotion.


### AG-M0-15

- [x] **AG-M0-15 COMPLETE** — Owner-authorized [PR #23](https://github.com/ENOS-JASON/sound-generator/pull/23) merged by `ENOS-JASON` at `adc59bb99b7691fac9bf086ab4db2aa3a62dbda2`; final [PR CI 46009069933](https://github.com/ENOS-JASON/sound-generator/actions/runs/46009069933) passed 93/93 tests, strict typecheck, lint, formatting, build and Chromium HTTPS smoke; build artifact `15202474252`.

**Roadmap source:** Define `FastComponentModel` / `ApproximationRegistry` contracts: generic analytic baseline, optional trained coefficient/lookup slot, version/unit/validity/fallback, component IDs and reference projection; training must be possible later without rewriting M1 solver.

**This agent delivers:** FastComponentModel and ApproximationRegistry public API with versioned coefficients/lookup and safe analytic fallback.

**Prerequisites:** `AG-M0-03`, `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/approximations, src/contracts/approximation`. Avoid editing other task owners' contracts.
**Required references:** [14](../14-modular-typescript-platform.md), [28](../28-shared-realtime-surrogates-and-calibration.md), [30](../30-agent-handoff-contracts-and-decisions.md).
**Acceptance checklist — AG-M0-15** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Two compatible mock components share one math kernel
- [x] out-of-domain returns safe baseline diagnostic
- [x] incompatible unit bindings rejected.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified evidence:** Owner-authorized [PR #23](https://github.com/ENOS-JASON/sound-generator/pull/23) merged by `ENOS-JASON` at `adc59bb99b7691fac9bf086ab4db2aa3a62dbda2`; final [PR CI 46009069933](https://github.com/ENOS-JASON/sound-generator/actions/runs/46009069933) passed 93/93 tests, strict typecheck, lint, formatting, build and Chromium HTTPS smoke; build artifact `15202474252`. `npm run check` exercised the six targeted tests in `tests/approximation.test.mjs`, including shared kernel/independent parameters, coefficient and lookup validation, out-of-domain fallback, invalid output, incompatible unit/basis rejection and reference projection. The owner explicitly authorized the public API merge. See [handoff](reports/AG-M0-15.md). Actual physical calibration and solver integration remain later work; this completes only the M0 contract card.


### AG-M0-16

- [x] **AG-M0-16 COMPLETE** — accepted backend-neutral contracts and verified owner-authorized merge; [ADR-007 accepted](../decisions/ADR-007-reference-compute-boundary.md). Owner-authorized [PR #25](https://github.com/ENOS-JASON/sound-generator/pull/25) was merged by `ENOS-JASON` on 2026-12-01 at `aafc42a3614d6c6a18be10b506050d890a435fba`. Final [PR CI 46686523623](https://github.com/ENOS-JASON/sound-generator/actions/runs/46686523623) on `33508675cb371af9c6e12cd7d92384be58e07bcd` passed 98/98 tests, strict typecheck, lint, formatting, build and Chromium HTTPS smoke, including the widget drag regression.

**Approved O3 implementation requirement (supersedes older provisional card language):** **O3-10 B + hardware:** versioned reference backend contract must support multicore CPU and **prioritized NVIDIA CUDA** in Windows/Linux, with an independently compiled **CUDA 12.x / `sm_61` Pascal** path for **GTX1080** (owner required). CUDA13 cannot be the sole toolchain. `AG-M6D-08` owns tested Pascal kernels. No modern GPU-only tensor assumptions; honest CPU fallback and numerical precision/VRAM policy. See [binding O3 decisions](../decisions/USER-APPROVED-O3-IMPLEMENTATION-DECISIONS.md) and [remaining verification](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Approved Round 2 requirement:** The `ReferenceComputeBackend`/experiment contract explicitly supports offline **Windows and Linux** capabilities and optional native CPU/GPU providers with hardware/precision/provenance, not a compulsory particular accelerator. Research output interfaces may support optional Parquet/HDF5 while browser ZIP remains canonical. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Define high-fidelity `ExperimentDefinition`/variation contracts: all-component manifest identity, one-part and preset-part changes, paired initial seeds/scenarios, fidelity config, reference-to-fast common output and study result formats.

**This agent delivers:** ExperimentDefinition/variation and complete reference manifest plus backend-neutral `ReferenceComputeBackend` capabilities, resource/device/precision metadata and native CPU/GPU/WASM/other adapter contracts; no specific native/GPU stack is approved yet. Record ADR-007.

**Prerequisites:** `AG-M0-03`, `AG-M0-08`, `AG-M0-04`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/contracts/experiments, tests/fixtures/contracts`. Avoid editing other task owners' contracts.
**Required references:** [19](../19-scenario-coverage-and-presets.md), [21](../21-adjustable-fidelity-multizone-reference-simulation.md), [27](../27-high-fidelity-experiment-orchestration.md), [28](../28-shared-realtime-surrogates-and-calibration.md).
**Acceptance checklist — AG-M0-16** (all unchecked until verified):

- [x] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Valid one-part and part-set manifest roundtrip
- [x] invalid component ID or undeclared extra change rejected.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [x] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Verified evidence:** [PR #25](https://github.com/ENOS-JASON/sound-generator/pull/25), [passing CI 46686270972](https://github.com/ENOS-JASON/sound-generator/actions/runs/46686270972) at `ac72880ce797ecceb8f1dba7507f1df37bcd6979`: `npm run check` passed 98/98 tests (including all five experiment fixtures), typecheck, lint, format and build; static and Chromium HTTPS smoke passed. Artifact `15509196143`. See [handoff](reports/AG-M0-16.md). Historical pre-merge evidence; final verification below.

**Post-merge reconciliation (2026-12-01):** Owner-authorized [PR #25](https://github.com/ENOS-JASON/sound-generator/pull/25) was merged by `ENOS-JASON` on 2026-12-01 at `aafc42a3614d6c6a18be10b506050d890a435fba`. Final [PR CI 46686523623](https://github.com/ENOS-JASON/sound-generator/actions/runs/46686523623) on `33508675cb371af9c6e12cd7d92384be58e07bcd` passed 98/98 tests, strict typecheck, lint, formatting, build and Chromium HTTPS smoke, including the widget drag regression. Prerequisites AG-M0-03, AG-M0-04 and AG-M0-08 are complete on main; [ADR-007](../decisions/ADR-007-reference-compute-boundary.md) is accepted. All criteria for this contract-only card are satisfied; physical backend implementation and CUDA/Windows/Linux hardware verification remain downstream. G0-A is not claimed complete.

### AG-M0-17

- [ ] **AG-M0-17 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved Round 3 acceptance:** G0-B reviewer checks `AG-M0-18` IndexedDB valid/corrupt/denied recovery and `AG-M0-19` AI PR integrator policy/permission feasibility. This is **not** proof that a privileged AI reviewer was deployed. See [owner-approved Round 3](../decisions/USER-APPROVED-ROUND-03.md).

**Approved Round 2 requirement:** Browser capability tests explicitly target **desktop Chrome/Chromium, Firefox, Safari** (on supported macOS), audio gesture/device fallback and WebGL-unavailable **Canvas 2D** mode; do not claim mobile support as required. See [Round 2 decision record](../decisions/USER-APPROVED-ROUND-02.md).

**Roadmap source:** Implement capability detection, error overlay, user gesture AudioContext start and static fallback UI.

**This agent delivers:** Capability detection, user-gesture AudioContext unlock and error/fallback UI.

**Prerequisites:** `AG-M0-01`, `AG-M0-10`, `AG-M0-14a`. If a predecessor is incomplete, use an accepted contract fixture and mark live integration pending.

**Owned area:** `src/app/capabilities, src/ui-shell/notifications`. Avoid editing other task owners' contracts.
**Required references:** [01](../01-architecture.md), [24](../24-simulation-clock-and-time-scaling.md), [26](../26-multipage-ui-and-floating-widgets.md).
**Acceptance checklist — AG-M0-17** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Audio suspend and unsupported WebGL mocked in E2E
- [x] user gesture resumes audio
- [x] 2D/telemetry remains accessible.
- [x] Commit tests/fixtures and an [agent handoff report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Post-merge reconciliation (2026-12-02):** PR #26 was verified merged by `ENOS-JASON` at `e1edc678ed27d823904a7fdd7d491d8ba09ca905`; [final CI 46748830924](https://github.com/ENOS-JASON/sound-generator/actions/runs/46748830924) passed on `d4921c885850e0abc5f33e7bf8003bfa7992c99c`, including check/build, static and Chromium HTTPS smoke. Scope and COMPLETE remain unchecked because live integration and the Firefox/Safari matrix remain unverified.

**Implementation submitted:** [PR #26](https://github.com/ENOS-JASON/sound-generator/pull/26), [handoff](reports/AG-M0-17.md). [CI 46748593329](https://github.com/ENOS-JASON/sound-generator/actions/runs/46748593329) passed 101/101 tests, typecheck, lint, formatting, production build and Chromium HTTPS integration at `637de73014480257a856f522906e2e70c56e9c94`; artifact 15541717095. Verified real AudioContext unlock at 44.1 kHz, mocked suspension/retry and graphics fallback, Canvas pixel evidence and telemetry. Owner review pending. ADR-001 ownership accepted; upstream live integration and browser matrix remain unverified. No completion or roadmap promotion.


### AG-M0-18

- [ ] **AG-M0-18 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved O3 implementation requirement (supersedes older provisional card language):** **O3-03 B / O3-13 B:** autosave config/controller, user mixer, source calibration, widgets, scenarios and **bounded recent debug data**; keep **current workspace + bounded configurable historical snapshots** by count/age/size, recover last-good transaction and enforce quota. No full high-fidelity data/history without cap. See [binding O3 decisions](../decisions/USER-APPROVED-O3-IMPLEMENTATION-DECISIONS.md) and [remaining verification](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Roadmap source:** Define versioned IndexedDB persistence and resilient local autosave for browser state, preserving ZIP snapshots as optional portable exports.

**Precise deliverable:** Build browser-only `PersistentWorkspaceStore` with versioned IndexedDB schema, stable key/owner namespaces for selected vehicle/controller, **independent versioned `DisplayUnitPreferences` (quantity defaults plus optional per-stat/channel overrides)**, wizard draft, audio mix/expert calibration reference, widget layout and small scenario/debug metadata. Autosave is asynchronous/debounced and never called inside AudioWorklet/solver; keep at least one last-known-good state on failed migration/quota. Expose save/recover/error/clear controls for M3 via a typed interface. Generated ZIP snapshots still come from AG-M0-13. Default factory carb loads only when **no valid saved user selection** exists.

**Inputs / prerequisites:** AG-M0-03 schema and AG-M0-13 export format, fixed user preference/control IDs; browser storage capability stub allowed. Coordinate with AG-M0-14a app shell.

**Owned files/modules:** `src/persistence/indexeddb/, src/contracts/persistence/, tests/browser/persistence`; other agent contract directories are outside this card without an accepted owner-approved ADR.

**Required reading:** [09](../09-data-contracts.md), [25](../25-core-diagnostics-recording-and-comparison.md), [26](../26-multipage-ui-and-floating-widgets.md), [agent handoff contract](../30-agent-handoff-contracts-and-decisions.md), [integration gates](../31-integration-gates-and-support-matrix.md), [approved Round 3](../decisions/USER-APPROVED-ROUND-03.md), [open technical validation](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Acceptance checklist — AG-M0-18** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [ ] Test first-run carb selection, change/save EFI, reload and recover EFI (not reset to carb), corrupted/unknown-version records, migration rollback, quota/denied IndexedDB fallback and portable ZIP export unaffected.
- [x] No raw multi-day research dataset autosave.
- [ ] Persisted expert trim remains separate from user mix.
- [ ] Versioned mixed metric/imperial quantity defaults and two different pressure-channel overrides survive save/reload and portable ZIP workspace restore without editing VehicleDefinition or its hashes; unknown/invalid unit IDs or corrupt preference records have safe migration/recovery.
- [x] Supply at least one positive and one negative fixture, actual test results, a versioned output/trace or UI evidence, and the [completion report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] Status is **blocked / fixture-only** rather than complete if required runtime, rights or credentials are unverified.
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [x] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Implementation handoff:** [AG-M0-18 report](reports/AG-M0-18.md). **Post-merge reconciliation (2026-12-02):** [PR #29](https://github.com/ENOS-JASON/sound-generator/pull/29) merged by `ENOS-JASON` at `b8e7b530a67725251aaf6c47c963e8c1326884c6`. [Final PR CI 46908072730](https://github.com/ENOS-JASON/sound-generator/actions/runs/46908072730) passed 104/104 tests, strict typecheck, lint, formatting, build, static and Chromium HTTPS smoke, including real IndexedDB save/reload, EFI selection, mixed units, ZIP roundtrip, bounded history and corrupt current snapshot recovery. The initial post-merge Pages run [46908316470](https://github.com/ENOS-JASON/sound-generator/actions/runs/46908316470) passed persistence but failed an existing synthetic audio frame-gap assertion; rerun succeeded (attempt 2, including public Pages deployment). ADR-006/011 approval, quota failure, migration rollback, full calibration/reference and browser/shell integration remain open. Scope and combined approval/merge criteria, COMPLETE and roadmap remain unchecked.

### AG-M0-19

- [ ] **AG-M0-19 COMPLETE** — check LAST, only after every criterion below passes, CI/integration review is accepted, and a real merged PR/commit is linked.

**Approved O3 implementation requirement (supersedes older provisional card language):** **O3-02 B / O3-15 B — conditional routine merging is owner-approved.** AI integrator may **merge normal one-card PRs** after explicitly configured/verified CI, branch protections, code ownership, schema/tests, security and license gates. **Mandatory owner escalation** for major ADRs, shared/public TypeScript APIs/ports/event contracts, cross-module ownership, security and licensing. Prove least-privilege GitHub bot identity/actual review/merge API before executing any merge, audit merge SHA/rules, reject self-review and CI-only auto-merge. Host/permissions still not installed or validated. See [binding O3 decisions](../decisions/USER-APPROVED-O3-IMPLEMENTATION-DECISIONS.md) and [remaining verification](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Roadmap source:** Specify and prototype the dedicated AI technical integration agent for routine GitHub PR reviews with CI validation and escalation to owner on major ADRs or unresolved conflicts.

**Precise deliverable:** Produce and, **only if the installed GitHub connection/permissions are technically verified**, configure an AI PR integrator that reads a single AG card, contract version and allowed file surface, checks CI/types/tests/fixtures/licenses and review security, emits review evidence, requests changes or escalates to the owner on major architecture, unsafe permissions or broken gates. Do **not** assume AI integration/merging is already configured. Keep least-privilege GitHub tokens and audit trails; never automatically merge solely on CI success; no unapproved branch-protection changes or owner-ADR acceptance. **Owner policy already conditionally authorizes routine merging after required checks** (O3-02 B); the **exact GitHub permissions, branch rules and verified safety enforcement** remain open and must be tested before activation.

**Inputs / prerequisites:** AG-M0-01 CI framework, AG-M0-02 GitHub CI, agent handoff contract [30](../30-agent-handoff-contracts-and-decisions.md), approved Round 3. Validate actual bot hosting/API review permissions with a disposable test PR before advertising autonomous review.

**Owned files/modules:** `.github/agent-review/, plan/agents/integration-policy/, tests/integration/agent-review`; other agent contract directories are outside this card without an accepted owner-approved ADR.

**Required reading:** [30](../30-agent-handoff-contracts-and-decisions.md), [31](../31-integration-gates-and-support-matrix.md), [10](../10-risks-and-decisions.md), [agent handoff contract](../30-agent-handoff-contracts-and-decisions.md), [integration gates](../31-integration-gates-and-support-matrix.md), [approved Round 3](../decisions/USER-APPROVED-ROUND-03.md), [open technical validation](../decisions/OPEN-VERIFICATION-AFTER-O3-APPROVAL.md).

**Acceptance checklist — AG-M0-19** (all unchecked until verified):

- [ ] **Scoped deliverable and dependencies:** implemented within owned files, using accepted versioned contracts and actual prerequisite evidence.
- [x] Given synthetic PRs (normal+green, failing tests, modified shared TypeScript contract, licensed reference missing redistribution, own-PR conflict, unknown owner ADR), return correct conditional-merge-eligible/request-changes/escalate action and recorded rationale.
- [ ] Demonstrate a *real authorized routine merge only after owner-approved branch/CI rules and bot permissions are established*, otherwise `APPROVE-READY-NOT-MERGED` and BLOCKED.
- [ ] Validate credential scopes and whether actual GitHub PR review action is possible
- [x] mark NON VALIDATED if integration unavailable.
- [x] Supply at least one positive and one negative fixture, actual test results, a versioned output/trace or UI evidence, and the [completion report](../30-agent-handoff-contracts-and-decisions.md#6-required-completion-report-from-each-agent).
- [x] Status is **blocked / fixture-only** rather than complete if required runtime, rights or credentials are unverified.
- [x] **Positive-path test/fixture:** passes with recorded command and actual result.
- [x] **Negative/invalid-path test/fixture:** passes with recorded command and actual result.
- [ ] **CI + artifacts:** applicable tests/checks actually executed and passed; trace/screenshots/fixtures and completion report recorded (or status remains BLOCKED).
- [ ] **Approval and verified merge:** project owner personally reviewed and merged **OR** verified authorized AI integrator reviewed and merged; required CI/branch checks, owner-only ADR/API/security decisions and a real merge are verified. Record PR, merge actor/SHA and evidence; owner needs no separate GitHub review or Markdown edit.

**Implementation submitted (fixture-only / NON VALIDATED):** see [policy](integration-policy/README.md), [live access probe](integration-policy/live-access-2026-12-02.json) and [handoff](reports/AG-M0-19.md). Actual repository branch read reports `protected=false` for `main`, required status checks off, rulesets empty; detailed branch protection returned 403 and credential identity endpoints are unavailable. No write/review/merge attempt by an independent bot; no autonomous merge activation, completion or roadmap promotion. [Diagnostic CI 46911631513](https://github.com/ENOS-JASON/sound-generator/actions/runs/46911631513) passed 117/117 tests (13 AG-M0-19 integration tests); versioned synthetic audit fixture retained in [evidence](integration-policy/synthetic-audit-v1.json). Temporary Prettier diagnostic removed. **Post-merge reconciliation (2026-12-03):** [PR #30](https://github.com/ENOS-JASON/sound-generator/pull/30) merged by `ENOS-JASON` at `98ba079ab15b84b8af1a47bdc69469f5e19db012`; clean [PR CI 46911883912](https://github.com/ENOS-JASON/sound-generator/actions/runs/46911883912) on `85de907bd9ad28fba4614f266564bea52917cd6c` passed 117/117 tests, typecheck, lint, formatting, build and Chromium HTTPS smoke; artifact `15623440130`. Owner merge and fixture CI verified, but combined approval/CI gates, scope, COMPLETE and roadmap remain unchecked because live branch enforcement and independent reviewer permissions are still unverified.
