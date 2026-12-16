# M2 · Spatial Z proof of concept

**Scope, measurement protocol and acceptance criteria approved 16 December 2026. Implementation awaits authorization.** The question is whether one articulated line character can remain recognizable, responsive and grounded through a turn on a phone while a visitor can bypass the scene at any time.

[Roadmap](roadmap.md) · [Decisions](decisions.md) · [Character and controls](game.md)

## Scope and entry

After explicit authorization use an isolated local route with an off-white plane, subtle grid, three labeled destinations at different depths, one path, Explorer Z, a fixed semantic destination list and a lightweight text view. Use neutral test labels only. No final art, real projects, full worlds, intro, backend, physics, audio or deployment. Confirm approved versions, hardware and measurement conditions first.

## Work order and acceptance

| Step | Implementation intent | Test and expected observation |
| --- | --- | --- |
| T1 Baseline | Record empty HTML and enhanced build sizes. Put controls outside the canvas. Delay the renderer and provide retry and bypass. | Block scene requests. Tab through all destinations and open the same text directly. No blank page or forced wait. |
| T2 Spatial rig | Use a root, pelvis, spine, head and paired shoulder, elbow, wrist, hip, knee and foot pivots. Join endpoints with thin rounded segments. Attach two equal circular rings and bridge to a rigid head mount. Use uniform scaling, neutral matte strokes and contact shadow. | Compare front, three-quarter and side captures at phone and desktop sizes. Check equal local radii, no frame distortion from parenting, no clipping or detached joints. Confirm depth by occlusion and parallax. Review perceived shape with owner. |
| T3 Locomotion | Separate destination, facing and speed from pose. Move by elapsed time with bounded steps, ease into turns, synchronize stride to distance and blend idle, walk, turn and stop. Add an interruptible glasses adjustment. | Replay identical trips at simulated 30 and 60 Hz. End within 1% of path length of the target, no overshoot, visible foot skating, joint pops or hand crossing lenses. Review slow-motion captures. |
| T4 Input | Resolve pointer hits to ground or anchor. Share the destination action with semantic buttons and touch. Normalize diagonal keyboard motion. Manual input cancels travel. Escape cancels. Clear held keys on blur. | Try near, far, behind, repeated taps, missed hits, immediate reversal, keyboard takeover, focus change and tab return. Latest valid input wins. No stale arrival or stuck movement. |
| T5 Camera | Start elevated at three-quarter view. Follow a damped target, fit Z and the next anchor within unobstructed space, update projection on resize. Compare perspective with orthographic only if readability fails. | Walk all directions, resize and rotate during travel. Head and feet stay visible, no abrupt spin, shake or camera drift at rest. |
| T6 Access | Give direct navigation and focus priority over movement and decorative gestures. Honor system motion preference and override. Stop follow and ambient animation in reduced mode. | Toggle mid-walk. Reach the destination directly with a stable view. Open text during adjustment, close and restore focus. Check screen reader labels, natural scrolling, zoom and touch. |
| T7 Resilience | Suspend hidden work, cap pixel ratio, simplify shadows, release scene resources on exit and expose a lightweight recovery path. | Force context loss, hide and resume, repeat mount and teardown 20 times. Preserve selected text. No duplicate loops, increasing listener counts or sustained resource growth after warm-up. |
| T8 Review | Assemble captures, timing traces, asset report, test outcomes, defects and alternatives. | Compare against agreed thresholds and obtain owner review before production rig work. |

## Approved measurement protocol

- Use one named capable desktop and one named mid-range physical phone. Record OS, browser, GPU if available, viewport, device pixel ratio, quality, power state, network profile and build identifier. Check both orientations and a 320 px layout. Emulation alone leaves the mobile gate open.
- Run a production-mode local build. Measure three cold and three warm starts. Separate critical compressed JS from deferred scene transfer, list shared bytes once and report time to usable links separately from time to first controllable frame.
- Warm up for 10 seconds. Repeat a 60-second route three times per device with idle, near travel, reverse, retarget, gesture interruption and direct access. Report median FPS, p95 frame time, long stalls, draw calls, triangles, resource counts and visible defects per run. Check a five-minute mobile loop for degradation.
- Approved pass targets are median 60 FPS desktop with rounding to whole FPS and at least 30 FPS mobile per run, p95 frame time at most 25 ms and 50 ms respectively, character below 20,000 triangles, critical JS below 300 KB compressed and initial 3D transfer below 2 MB. Report every miss. Chapter 21 page metrics require a representative portfolio later.
- Automate travel math, cancellation, focus and bypass where feasible. Review silhouette, grounding, glasses and camera comfort manually. Save actual observations alongside expected outcomes. No measurements exist yet.

## Audit guidance for execution

These details clarify the proposed test procedure. D15 remains the acceptance baseline. See [readiness](readiness.md) for the package shortlist and outstanding decisions.

1. **Entry and isolation.** Record D05–07, written authorization and the local-only boundary. Once authorized, verify a clean dependency resolution, single React instance, lockfile, licenses, advisories, strict type check and production build. Stop on incompatible peers. Record shell-only measurements before introducing the scene.
2. **T1 before T2.** Use three neutral destinations A, B and C with distinct text. Each has a direct link and a separate travel control. Confirm direct reading with the scene bundle blocked. Scope initialization errors to the scene. Do not add a world manager, backend, movement physics, persistent preferences or production asset pipeline.
3. **T2 before T3.** Check a still front view first. Compare a shared unit cylinder with rounded joint caps for limbs and thin ring geometry for glasses against the grid at actual phone size. Scale segments along their own length only. Keep rings outside stretched limb transforms. Reuse buffers and materials. Test silhouette against light canvas at both quality limits before adding gait.
4. **T3 before T4 and T5.** Feed scripted destinations into the controller first. Use one elapsed-time source, bounded simulation steps, distance-based cadence and planted-foot checks. Test zero-distance selection separately from the 1% travel tolerance. A stationary reselect must stay still. Route all manual input through the same controller, then add camera damping. Inspect motion with a fixed camera before judging follow behavior.
5. **T6 and T7 throughout.** Recheck the direct path after every increment. Test keyboard-only, touch, screen reader, reduced motion on entry and mid-route, blur, resize, hidden tabs, unsupported WebGL 2, failed scene import, context loss and explicit retry. Verify one active loop after retry and zero scene loops after teardown.
6. **T8 exit.** Supply a per-device results table, front and oblique views, motion sample, transfer breakdown, resource trend, fault outcomes, blockers and recommendation. An untested physical phone or missing evidence is an open result. Never promote the test scene into production by default.

### Repeatable run sheet for D06 review

| Time after warm-up | Exercise | Record |
| --- | --- | --- |
| 0–10 s | Idle at A, trigger glasses adjustment | Frame visibility, gesture and grounding |
| 10–20 s | Select nearby B by pointer or tap | Arrival error, foot contacts and camera fit |
| 20–30 s | Travel toward C, reverse to A before arrival | Latest selection, no stale arrival |
| 30–40 s | Retarget during movement, then cancel | Stop position, camera settling and input ownership |
| 40–50 s | Interrupt adjustment with direct text access, close and return | Immediate content, focus restoration, quiet camera |
| 50–60 s | Resume movement and settle at B | Frame pacing, final pose and resource counts |

Proposed conventions pending D06 confirmation. Use a 60 Hz comparison where supported and note device refresh limits. Record median one-second FPS and p95 frame intervals for each run, including long frames during active rendering. Label deliberately suspended intervals separately and report their duration. Do not discard stalls or average a failed run into a pass. Measure cold transfer as compressed response bodies with cache disabled, then repeat warm with cache enabled. Count common scripts once in the critical bucket. Report deferred JS and 3D resources separately and together. Use decimal KB and MB. Measure character triangles from the actual rendered parts, counting instances and excluding the grid.

For the 20 lifecycle cycles log geometry, textures, listeners and active loops at the same post-teardown point. Compare cycles 5, 10, 15 and 20. Investigate retained growth before sign-off. Renderer caches can plateau above zero. Record manual defects separately from numeric results. A passing frame rate cannot override clipping, inaccessible controls or lost identity.

## Decision after testing

Advance only if access, identity, control and agreed device checks pass and the owner accepts the result. If strokes shimmer, compare segment thickness and sampling before increasing resolution. If frames read poorly, adjust framing and pose while retaining true circles. If gait fails, compare authored clips on the same rig. If mobile misses, isolate fill cost from animation and draw calls by toggling one factor per run. Retest before proposing a new package or renderer. Incomplete device evidence keeps feasibility open.
