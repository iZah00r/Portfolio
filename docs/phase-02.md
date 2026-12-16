# Phase 02 · Spatial Z review

16 December 2026 · v0.2.0 · branch `prototype/spatial-z` · tested application checkpoint `2073da9` · production build `KXLDe7pJr_nDNgCeABvCe`

**Desktop implementation and automated checks complete. Physical phone validation and owner acceptance pending. Phase 03 is on hold.**

[Run locally](../README.md) · [Pixel 6 Pro procedure](phone-test.md) · [Specification](prototype.md) · [Decisions](decisions.md)

## Visual evidence

Actual local Chrome captures. The portrait capture is a resized desktop browser.

![Z in the off-white test scene with three reference shapes](evidence/desktop.png)

[Walking and target path](evidence/walk.png) · [Running](evidence/run.png) · [Wave](evidence/wave.png) · [Glasses adjustment](evidence/adjust.png) · [412 × 892 viewport](evidence/phone-viewport.png)

Review Z in motion, particularly the narrow profile of the frame rims during turns, whether the stride feels natural and whether the camera remains comfortable. Thin circular rings project to ellipses and can be seen edge-on. Review captures alongside the live prototype. No permanent facial features, clothing or new environments were introduced.

## What was built

| Task | Implementation | Evidence and disposition |
| --- | --- | --- |
| T1 | Pre-rendered HTML controls, settings, instructions and direct text. No travel needed to read all three descriptions. | Standalone shell built and tested before the scene, 10,008 decoded HTML bytes. Final page 10,107 decoded bytes. Three descriptions also available without JS. |
| T2 | Reusable rounded cylinders and joint caps, matte circular head, rigid paired torus frames with transparent lenses. | 9,264 triangles for Z, below 20,000. Rig tests check matching 0.122-unit radii, uniform scale and transparency. Owner visual approval pending. |
| T3 | Fixed 120 Hz integration, bounded catch-up, eased facing and speed, distance-based stance and swing, idle, automatic adjustment and interruptible gestures. | Arrival and peak speeds pass at simulated 30, 60 and 120 Hz. Steady planted-foot and stationary tests pass. Curved transitions still require visual judgment. |
| T4 | Ray-to-plane pointer input, touch taps, visible target path, marker and map selection, keyboard takeover, Shift, Run, cancel and reset. | Chrome and Edge interaction scripts passed. Touch is browser emulation only. |
| T5 | Damped three-quarter perspective, speed anticipation, portrait fit and responsive anchors. | Camera math passed at 320 × 640, 1280 × 800 and 860 × 390. Chrome also passed a viewport change during travel. |
| T6 | Focus-scoped shortcuts, native dialogs, motion preference and override, static reading and lightweight mode. | Chrome and Edge checks passed. Chrome accessibility tree, keyboard focus, blur and Tab verified. Human assistive technology review open. |
| T7 | Automatic DPR adjustment from 0.75 to 1.5, visibility and dialog suspension, explicit disposal, renderer error boundary and retry. | Unsupported WebGL 2, interrupted scene imports, actual context loss via extension and recovery tested in Chrome and Edge. Twenty Chrome teardown cycles passed. |
| T8 | Production measurements, visual evidence and handoff. | Desktop thresholds met under the conditions below. The mobile and owner gates remain open. |

### Technical boundaries

The Next.js shell in `app/` owns dialogs and avoids a server dependency on WebGL. A client-only Fiber canvas loads after capability detection. `scene/geometry.ts` owns reusable mesh resources. `rig.ts` joins articulated endpoints. `controller.ts` integrates movement while `animation.ts` poses the rig. `input.ts` handles scene-scoped input. `camera.ts`, `floor.tsx`, `stage.tsx` and `monitor.ts` handle framing, ground shader and landmarks, lifecycle and quality respectively. Lightweight mode unmounts the scene. Retrying restarts at the initial position. Three directly readable descriptions share one dialog instead of separate prototype detail routes.

There is no production portfolio, persistence, backend, outside API, remote artwork or deployment. System fonts keep this study self-contained. The prototype uses a single CSS file. Final brand typography and a production component library remain outside this phase.

## Dependency verification

Node 24.13.1, npm 11.8.0 and Git 2.52.0 were available. Kept the installed Node 24 line. Resolved exact stable versions with engine-strict and strict peer checks in lockfile-only mode before installation. Inspected lock entries for prereleases, direct version matches and lifecycle scripts. Used npm ci from the preserved [lockfile](../package-lock.json) with scripts disabled. npm reported 85 packages added, 86 audited and zero known vulnerabilities at installation. One React runtime is resolved. No peer overrides.

| Purpose | Confirmed pins |
| --- | --- |
| Framework | Next 16.5.2, React and React DOM 19.3.1 |
| Rendering | Three 0.187.0, React Three Fiber 9.8.2 |
| Compiler and declarations | TypeScript 6.0.3, @types/node 24.19.5, @types/react 19.3.4, @types/react-dom 19.3.0, @types/three 0.187.0 |
| QA | Vitest 5.1.2, Vite 8.4.4 for tests, @playwright/test 1.66.0 driving the existing browsers |

npm listed three optional lockfile packages as extraneous on Windows, @emnapi/runtime, @img/sharp-wasm32 and tslib. They are not direct application imports. Strict installation, type checking, build and browser execution succeeded. Retain the lockfile. Check optional platform binaries again before changing environments. Direct packages declare MIT or Apache-2.0. The transitive graph includes other terms such as LGPL for image binaries and MPL for Lightning CSS. Retain applicable notices and review actual redistribution before any later release. This local audit does not certify future security or license compliance.

## Verification record

- Production build and strict TypeScript passed. Lint passed using TypeScript unused-local, unused-parameter, return-path and fallthrough checks plus Git whitespace checks. No separate ESLint or framework lint rule set was installed.
- Vitest passed 14 tests in three files. Arrival error is 100 × planar endpoint distance to target divided by initial straight-line distance. Origin to (−4, −2) ended exactly at target in all six speed and frame-rate combinations, giving 0% against ≤1%. Zero distance is tested separately. The final step is clamped to the remaining distance. This does not measure the accuracy of a visitor's tap.
- Playwright drove installed Chrome 159.0.8154.59 and Edge 159.0.4402.55 in headless mode on Windows 11. Both passed shell, movement, sprint, gestures, navigation, keyboard cancellation, emulated touch, reduced motion, fallback, retry and direct reading tests. The scene scripts were deliberately blocked and unblocked in both browsers.
- Chrome layout checks at 320 × 568, 390 × 844, 412 × 892, 768 × 1024, 844 × 390, 1024 × 768, 1440 × 900 and 1920 × 1080 found no horizontal overflow and all three starting markers visible. A small-screen overlap between the pyramid and reset was corrected. Visual review also caught an initially missing shader target indicator. The final walking capture shows the fix.
- Chrome lifecycle test repeatedly disabled and restored rendering. Each teardown reached zero tracked WebGL contexts and no additional indexed draw calls over the next 150 ms. Browser counters after forced garbage collection were stable. This checks observable leakage signals, not exact driver memory.

| Teardown | DOM nodes | JS listeners | Active WebGL contexts |
| --- | ---: | ---: | ---: |
| 5 | 125 | 338 | 0 |
| 10 | 125 | 338 | 0 |
| 15 | 125 | 338 | 0 |
| 20 | 125 | 338 | 0 |

Development-only Diagnostics displayed state, position, speed, target, frame statistics, DPR, draw count and geometry/texture counts. A sampled idle frame reported 9,914 scene triangles, 52 draw calls, 15 geometries and one texture. These are a development sample, separate from production performance runs.

## Performance report

Reference laptop verified by CPU, RAM and WebGL renderer. Core i5-1235U, approximately 8 GB, Intel UHD via ANGLE D3D11. Production server on loopback, no network throttle. Headless Chrome, 1280 × 800, DPR 1. OS power state and physical display refresh were not independently recorded. These numbers describe this browser session only.

| Chrome run | Median FPS | p95 interval | Worst interval | Frames over 50 ms | Dialog pause |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 60 | 17.0 ms | 33.4 ms | 0 | 2.033 s |
| 2 | 60 | 16.9 ms | 17.4 ms | 0 | 2.033 s |
| 3 | 60 | 16.9 ms | 17.2 ms | 0 | 2.033 s |

[Frame samples and one-second counts](evidence/chrome-frames.json). Each 60-second route followed a ten-second warm-up. The script exercises adjustment, travel, reversal, retarget, cancellation, direct reading and return to B. FPS is median browser animation callbacks per complete active second. Seconds intersecting deliberate dialog pauses were excluded from the median. p95 uses active callback intervals including stalls. The 60 FPS and ≤25 ms desktop targets passed by this method. These are browser scheduling measurements, not a GPU presentation trace. The timed route was run in Chrome only.

| Initial transfer | Measured encoded body | Budget |
| --- | ---: | ---: |
| HTML | 3,100 bytes | Observed |
| Critical JS | 141,427 bytes | <300,000 |
| Deferred 3D JS | 249,316 bytes | <2,000,000 |
| All JS combined | 390,743 bytes | Reported for clarity |

The critical group contains scripts referenced in initial HTML. The two lazy scene chunks load automatically after hydration. No external 3D model, texture or font transfers. Warm starts reused cached JS with zero script network transfer. Time to shell uses first observed navigation button handler attachment. Time to scene uses first Idle status. Both are proxies for readiness.

| Browser | Cold shell ms | Cold scene ms | Warm shell ms | Warm scene ms |
| --- | --- | --- | --- | --- |
| [Chrome](evidence/chrome-loads.json) | 318, 102, 89 | 874, 600, 568 | 39, 31, 40 | 461, 479, 500 |
| [Edge](evidence/msedge-loads.json) | 239, 95, 93 | 777, 551, 556 | 41, 34, 34 | 492, 484, 491 |

## Remaining checks and Phase 03 recommendation

1. Run the [physical Pixel procedure](phone-test.md). No connected Pixel was available for this audit. Mobile ≥30 FPS, ≤50 ms p95, thermal behavior over five minutes, device touch and real orientation remain unverified.
2. Confirm natural turning, limb transitions, glasses readability and camera comfort with the owner. Straight gait checks cannot rule out every transition artifact. Thin wireframes can alias at low resolution. Review actual screen-reader behavior, browser zoom and long background/resume before claiming accessibility conformance. Firefox and Safari were not tested.
3. If a real phone misses targets, profile pixel fill and overdraw first. Only consider geometry batching or a new dependency if the evidence supports it. Recheck movement after any changes.
4. Keep Phase 03 closed until the missing evidence is reviewed and the owner gives explicit approval. The rig is a candidate for further work, not a finalized production model.
