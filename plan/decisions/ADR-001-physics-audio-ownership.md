# ADR-001 — Authoritative real-time physics and audio execution ownership

**Status: Accepted (2026-12-01), explicitly approved by the project owner.** This decision freezes ownership, not production performance certification. It implements UD-R1-02 and O3-01 following the supplied primary-desktop comparative evidence. The owner explicitly accepted Worker-owned physics with AudioWorklet-based audio processing, including the documented benchmark limitations, and requested the repository and tracking be updated.

## Decision

- The dedicated **Worker is the sole authoritative owner** of the real-time SimulationClock, validated simulation commands, deterministic fixed-step coupled engine/drivetrain/electrical physics and canonical domain events. Audio, rendering, UI and diagnostics consume read-only state/events; no second physics owner, duplicated integration or renderer-driven clock.
- **AudioWorklet owns procedural source synthesis, phase reconstruction from authoritative events/state, DSP, mixing and audio output**, not authoritative vehicle physics. Audio processing must remain bounded and non-blocking.
- Main thread owns UI and scenario editing, not physics integration. Use versioned, bounded asynchronous transport with event identity/order, tick/sample-frame mapping, queue watermarks and explicit underrun/gap/overflow reporting. GitHub Pages must not require SharedArrayBuffer or cross-origin isolation. Do not silently drop/duplicate authoritative events or hide audio degradation.
- On transport starvation, emit bounded safe audio (silence where necessary), record the fault and retain a single authoritative clock; no silent switch to Worklet-owned physics. If Worker/audio support is unavailable, expose the unavailable/degraded state and retain safe read-only/telemetry controls where possible. Do not claim an alternate live solver fallback without a later validated decision.
- Final transport buffering, scheduling, latency budgets and recovery policies remain implementation work, measured with representative physical/audio loads.

## Evidence — primary desktop (2026-12-01)

Eight owner-supplied **non-smoke** JSON reports from the same deterministic I4 fixture, 3 simulated seconds per location; 1x and 0.1x, 44.1 and 48 kHz, both execution orders. Windows 11, Intel Core i9-10900KF, 32 GB RAM, NVIDIA GTX 1080 8 GB, driver 582.78 (owner-reported notes); browser user agent Chrome/158.0.0.0, Win32, 16 logical processors. Reported AudioContext base/output latency 10/40 ms; exact OS/browser build beyond recorded user agent and audio device/driver not supplied.

| Sample rate (Hz) | Scale | First | Worker underrun frames | Worklet underrun frames | Matched generated PCM hash | Visibility | Raw evidence |
| --- | --- | --- | ---: | ---: | ---: | --- | --- |
| 48000 | 1x | worker | 0 | 0 | 2289846533 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151209064.json) |
| 48000 | 1x | worklet | 0 | 0 | 2289846533 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151195082.json) |
| 48000 | 0.1x | worker | 0 | 0 | 2273527365 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151347504.json) |
| 48000 | 0.1x | worklet | 0 | 0 | 2273527365 | Worklet hidden | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151282620.json) |
| 44100 | 1x | worker | 256 | 0 | 3796449689 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151399616.json) |
| 44100 | 1x | worklet | 0 | 0 | 3796449689 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151385713.json) |
| 44100 | 0.1x | worker | 256 | 0 | 1115012407 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151534796.json) |
| 44100 | 0.1x | worklet | 0 | 0 | 1115012407 | Visible | [JSON](../agents/reports/evidence/AG-M0-10/2026-12-01/ag-m0-10-benchmark-1796151467920.json) |

All 8 comparisons have equivalent summaries, identical paired generated PCM hashes, 3,000 physics ticks, 82 domain events and state/event summary hash 361148396. Both locations have zero reported audio-frame discontinuities, unanswered pings and observed AudioContext suspensions in all 8 runs. The same generated PCM hash does **not** include the silence inserted on starvation.

| Metric | Worker | AudioWorklet |
| --- | ---: | ---: |
| Mean startup across 8 executions (ms) | 11.512 | 1.875 |
| Pooled mean main-to-solver ping (ms, 525 replies each) | 0.206 | 0.268 |
| Maximum main-to-solver ping (ms) | 0.600 | 1.300 |
| Zero-queue-underrun runs | 6/8 | 8/8 |
| Total queue-underrun frames | 512 | 0 |
| Solver-compute timing samples | 47490 | 0 (unavailable) |
| Mean measured solver-compute time per block (ms) | 0.0098 | unavailable |
| Maximum measured solver-compute time per block (ms) | 0.600 | unavailable |
| Callback jitter samples | 0 (unavailable) | 0 (unavailable) |
| Worker-to-Worklet round-trip timing samples | 0 (unavailable) | not applicable |

The Worker starved twice, each time for 256 frames at 44.1 kHz when executed first (1x and 0.1x): approximately 5.80 ms inserted silence per affected run. All Worklet runs had no queue-starvation frames. One Worklet execution at 48 kHz/0.1x was hidden during the run; keep its evidence but do not treat it as a fully controlled visible-tab comparison. Reported clock gaps are logical render-frame gaps, not proof of zero physical-device underruns. Ping is a round-trip proxy, not control-to-audible-output latency. Startup excludes AudioContext initialization. Worklet compute/jitter and direct transport timing are null, not zero; actual process CPU/memory/GC, physical output underruns, controlled visibility/suspension and representative production-load performance were not measured.

## Rationale and alternatives

AudioWorklet-owned physics gave faster startup and no synthetic queue starvation, but puts future complex coupled physics directly inside the real-time audio deadline. Worker ownership isolates that computation, retains an independently testable deterministic solver, and is more appropriate for the planned expandable component graph. The cost is asynchronous buffering/transport and potential starvation. The owner explicitly chose the Worker boundary after considering these trade-offs, not because the measurements proved the Worker universally faster. No dual-authority hybrid was selected.

## Implementation / acceptance follow-up

- AG-M0-10: fixed-step clock and equivalent synthetic fixture are implemented and merged in [PR #12](https://github.com/ENOS-JASON/sound-generator/pull/12), merge `f6e2bcfd00334bba0a3812d02530ef8fe2d4b611`, [CI 45651561290](https://github.com/ENOS-JASON/sound-generator/actions/runs/45651561290) (54/54 tests, typecheck/lint/format/build and Chromium HTTPS comparison). Desktop evidence and architecture approval are now recorded. Remaining performance criteria are unverified, not silently checked.
- AG-M1-01 and AG-M2-01: implement the single Worker-owned production runtime and bounded sample-accurate event/phase bridge with explicit startup, starvation, recovery and loss diagnostics. Do not treat the synthetic four-block lookahead as a validated production buffer.
- AG-M2-04/05 and AG-M8-01/05: measure actual representative load CPU/memory/GC, Worklet deadlines/jitter, transport/control-to-audio latency, hardware/device underruns, visibility/suspension and supported-browser behavior; test the owner's machine and required browser matrix. Preserve deterministic state/events and audio headroom. Resolve missing AG-M0-10 measurements with real evidence; these are not a pending ownership decision or a requirement for reapproval of ADR-001.
- AG-M0-11/12/14 and G0-B: fixture merges remain fixture-only until applicable integration criteria pass. ADR-001 is no longer an architectural blocker; no downstream completion or phase-gate success is inferred.
