# STROKE / SYNTAX · Pre-development readiness report

16 December 2026 · Master Blueprint v1.0 · [Index and source fingerprint](README.md)

## Executive summary

**Ready for an owner decision on the isolated prototype. Implementation is on hold.** The approved architecture can support the intended experience. The remaining high-risk questions are character readability, motion quality, mobile rendering cost and failure recovery. A local prototype can test those without a production model, finished portfolio or hosted service.

The source comparison found no missing chapter text or named requirement after normalizing formatting. The initial review missed a page-reference indexing error, an incorrect route count and several gaps between the specification and the execution plan. These are corrected below. D15 remains in force. No change to identity, worlds, features, release priorities or approved performance limits is proposed.

## Completed documentation and audit evidence

Reopened the 30-page PDF from Downloads and matched its SHA-256 and fresh page extraction to the original review. Pages 1–3 are cover and guide. The chapter comparison joins wrapped lines, removes recurring page furniture and table headers, and normalizes Markdown formatting. It preserves the text of chapters 01–30. The original remains authoritative for artwork, layout and the character studies on pages 1 and 8. No production artwork was extracted.

| File reviewed | Source and result |
| --- | --- |
| [Product](product.md) | 01–02, 14–15, 28. Objectives, artifact types, full record fields, case studies, archive and future growth retained. Biography and offerings remain provisional. |
| [Creative](creative.md) | 03, 06–08. Origin, six ST zones and seven SY zones, entry sequences, abilities and exclusions retained. |
| [Brand](brand.md) | 04. Names, taglines, three palettes and type families intact. Contrast checks below limit usage by role. |
| [Game](game.md) | 05, 09–11, 16. All 22 animations, controls, timings, temporary Fusion and echoes, optional commands and signature concepts retained. |
| [UX](ux.md) | 12–13, 17–18. Component states, settings defaults, all eight intro beats, motion timing, errors, mobile and parity retained. |
| [Technical baseline](technical.md) | 19–22. Candidate tools, 14 route patterns, assets, tier settings, budgets and discovery requirements retained. |
| [Registers](requirements.md) | 23–24. FR-001–045 including 28 P0, 10 P1 and 7 P2. NFR-001–016 present. |
| [Delivery](delivery.md) | 25–27, 30. Original estimates, TC-001–020, risk register, release gates and pending decisions retained. |
| [Inventory](checklist.md) | 29. All 94 items unchecked across the long-term plan. |
| [Index](README.md) | Source guide and cross-references. Corrected 28 inaccurate page labels across the nine source files, including the missing chapter 30 locator. |
| [Project instructions](../AGENTS.md) | Owner rules and chapters 03–13, 16, 18 and 30. Expanded permanent restrictions on style, character, motion, gameplay and publication. |
| [Architecture](architecture.md) | 11–15, 18–24. Corrected 15 to 14 patterns. Added direct HTML responsibilities and failure checks. |
| [Roadmap](roadmap.md) | 10–13, 16, 20, 23–30. Clarified M6 to M7 reuse, content dependencies, deferred cross-world tests and Universe Pulse coverage. |
| [Prototype](prototype.md) | 09–11, 17–21, 25–26. Preserved T1–T8, added a repeatable 60-second run and fault observations. |
| [Decisions](decisions.md) | 30 and subsequent owner response. Repaired the D15 table row. Preserved separate approval for implementation. |
| [Progress](progress.md) | 26, 29–30. Distinguished metadata review from unrun software tests and unresolved inputs. |

## Incomplete requirements and recommended corrections

| Finding | Disposition |
| --- | --- |
| The source describes P0 keyboard movement as optional. | Implement it in P0 and let visitors opt out. Keep shortcuts scoped to an active scene. Never consume keystrokes in text fields, screen reader navigation or dialogs. |
| Creative priority and release priority differ for echoes, advanced gestures and procedural effects. | Use chapter 23 release priorities. Keep basic welcome and glasses adjustment in P0, advanced behavior in P1 and temporary echoes in P2. Reconfirm the animation allocation before production. |
| The intro could delay access for eight seconds. | Make Skip, index and direct destinations usable on first paint. Deep links and reduced motion bypass the sequence. Never wait for the scene to publish HTML. |
| The initial content architecture spans 13 categories. Actual examples are unselected. | Retain every category, seed each discipline only with approved examples and confirm public lab timing. Keep empty or private work out of search, links and metadata. |
| Chapter 19 lists more tools than the approved architecture uses. | Preserve those as candidates. Avoid a second animation clock, global store, rigid-body engine, CMS or custom exhibition per project until a measured need justifies them. |
| Component defaults, animation timings and camera comfort need visual review. | Check chapters 10–13 during M3–7 with captures and real inputs. Review the three forms and full state inventory before approving production assets. |
| Final content, contact delivery, budget, domain, permissions and device matrix are unavailable. | Use [the input register](progress.md) and D08–14. None is a reason to invent data. Only prototype-specific decisions are needed for M2. |

## Final proposed stack and compatibility evidence

The approved choices remain Next.js App Router, React, strict TypeScript, CSS Modules and custom properties, Three.js through React Three Fiber, a single animation clock, typed controller events and local state. Generate public HTML from structured data. Validate publishing at build time. Keep the future inquiry endpoint separate from the client and cacheable pages.

**Candidate versions for D05 only.** Read-only registry snapshot and official documentation reviewed on the audit date. The web search service was unavailable, so the checks below used direct public registry and vendor requests. Exact pins require owner approval and a freshness check. No dependency tree was created.

| Layer | Candidate | Evidence and recommendation |
| --- | --- | --- |
| Runtime | Node 24 LTS, npm with committed package-lock.json | Local Node 24.13.1 and npm 11.8.0 found. The [Node release index](https://nodejs.org/dist/index.json) listed 24.24.0 on the same LTS line. Prefer a maintained 24.x patch after approval. Do not silently change the system installation. |
| Framework | [Next 16.5.2](https://registry.npmjs.org/next/16.5.2), [React](https://registry.npmjs.org/react/19.3.1) and [React DOM](https://registry.npmjs.org/react-dom/19.3.1) 19.3.1 | Next declares Node ≥20.9 and accepts React 19. DOM requires React ^19.3.1. Use a single matched React pair. |
| Rendering | [Three 0.187.0](https://registry.npmjs.org/three/0.187.0), [Fiber 9.8.2](https://registry.npmjs.org/@react-three/fiber/9.8.2) | Fiber requires React ≥19 and <19.4 and Three ≥0.156. DOM 19.3.1 fits. Native and Expo peers are optional. Do not float React past the upper bound. |
| Compiler | [TypeScript 6.0.3](https://registry.npmjs.org/typescript/6.0.3) proposed | [Next installation](https://nextjs.org/docs/app/getting-started/installation) lists a 5.1 minimum. [Next TypeScript guidance](https://nextjs.org/docs/app/api-reference/config/typescript) identifies a compiler API difference for TypeScript 7. Prefer 6 for the first integration. Revisit 7.0.2 after validating the build path. |
| Type declarations | [Node 24.19.5](https://registry.npmjs.org/@types/node/24.19.5), [React 19.3.4](https://registry.npmjs.org/@types/react/19.3.4), [React DOM 19.3.0](https://registry.npmjs.org/@types/react-dom/19.3.0), [Three 0.187.0](https://registry.npmjs.org/@types/three/0.187.0) | Match runtime families. Avoid the registry default Node 26 types on Node 24. DOM types accept React types ^19.3.0. |
| Tests | [Vitest 5.1.2](https://registry.npmjs.org/vitest/5.1.2), [Vite 8.4.4](https://registry.npmjs.org/vite/8.4.4), [Playwright Test 1.66.0](https://registry.npmjs.org/@playwright/test/1.66.0) | Vitest accepts Node 24 and requires a Vite peer supporting 8.x. Vite accepts ≥22.12 and Playwright ≥20 for Node 24. Keep Vite confined to test tooling. Playwright needs matching browser binaries. Start with Chromium and retain physical device testing. |
| Content, later | [Zod 4.6.7](https://registry.npmjs.org/zod/4.6.7) snapshot | Recheck at M4. No schema dependency needed for three neutral prototype labels. |

The inspected direct runtime packages declare MIT. TypeScript and Playwright Test declare Apache-2.0 in the inspected metadata. This is a preliminary screen. After authorization check the actual resolved graph, license obligations, current advisories, OS-specific binaries and reproducible clean install. Run strict type checking and a production build, inspect duplicate React copies, verify hydration and inspect actual transferred chunks. Do not force peer conflicts or waive build errors. Direct range compatibility alone cannot establish runtime compatibility.

### Required software, assets and services

- **Available locally** on Windows are Node, npm, Git 2.52.0, Chrome and Edge. No initialized repository or project manifest. Confirm hardware acceleration, actual GPU, browser versions, refresh rate and phone access. A global TypeScript installation is unnecessary.
- **M2** needs an editor, terminal, local test server, approved packages and browser tooling, a desktop, a physical phone, network access for approved package retrieval and a way to reach the test build privately. A browser profiler, keyboard, touch and a screen reader are needed for review. Use procedural primitives, neutral text and system fonts. No paid services, accounts, cloud hosting, production assets, model downloads or external API keys are required.
- **Later** review Figma, Blender/GLB, final marks, icons, licensed Space Grotesk, Inter and JetBrains Mono, project media and descriptions, verified resume and optional licensed sound. Select hosting, contact delivery, spam controls, domain and monitoring before their dependent gates. GitHub and analytics remain optional.

## Feasibility and independent access

| Risk | Control and failure signal |
| --- | --- |
| Rig and glasses | Keep rigid, equal-radius frames outside nonuniform limb scaling. Side views naturally foreshorten. Inspect front, oblique and side samples for visibility and hand collisions. Reject distorted local geometry. |
| Procedural geometry | [Basic WebGL lines](https://threejs.org/docs/pages/LineBasicMaterial.html) render at one pixel. Use shared thin mesh segments and rings for Z. Inspect shimmer and gaps at phone size. Avoid rebuilding buffers per frame. |
| Motion | Bind cadence to distance and test fixed input at 30 and 60 Hz. Separate root travel from pose. Compare foot contacts, stops, turns, interruption and resumed tabs for drift. |
| Camera | Bounded damping, safe framing and aspect updates prevent jitter and clipping. Verify after rotation and during reversal. Reduced motion uses immediate selection and a stable view. |
| Graphics and mobile | [Three WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) requires WebGL 2. Capability failure must select lightweight HTML. Cap pixel ratio, simplify shadows, inspect overdraw and compare five-minute thermal behavior. Never sacrifice essential content. |
| Lifecycle | Repeat teardown and context loss. Track resource counts and pending requests. Cancel stale destinations and prevent duplicate loops. Investigate growth beyond warmed caches. |
| HTML independence | Follow [Next lazy loading guidance](https://nextjs.org/docs/app/guides/lazy-loading). Confine browser-only code to a client boundary. Test blocked scene imports, denied storage, direct URLs, keyboard and real touch. |

**Access verdict** — The design provides an independent path for all 14 patterns in the [route matrix](architecture.md). M2 proves only the neutral destination bypass. M4 and M8 must prove real content parity, download and form delivery. M9 reviews applicable WCAG 2.2 AA criteria. There is no running website to certify.

**Color check** — Calculated opaque sRGB contrast from chapter 04 using the [WCAG contrast method](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Origin graphite on canvas is 4.34 to 1 and STROKE blue on canvas is 4.39 to 1. Both miss 4.5 to 1 for normal text. Use approved charcoal on those canvases at 13.85 and 14.13 to 1. STROKE violet reaches 5.16 to 1. Vermilion, yellow and emerald on that canvas are below 3 to 1. SYNTAX structure on void is 1.91 to 1, while symbols reach 7.76 to 1. Keep low-contrast accents decorative or add qualifying text and outlines. Recheck actual transparency, focus and hover states. No palette changes.

## Phase 2 plan and acceptance

Use the [detailed implementation order, test script and evidence requirements](prototype.md). The approved scope is Explorer Z, a grid and path, three neutral destinations, direct text and a responsive camera. No finished worlds, story sequence, portfolio claims or services.

| Gate | Required result |
| --- | --- |
| T1 | Shell-only baseline recorded. All three text destinations reachable while scene requests fail. |
| T2 | Front, oblique and side review on both devices. True circular frames, intact joints, grounded form and fewer than 20,000 character triangles. |
| T3–4 | Idle, walk, turn, stop and interruptible adjustment. Travel error at most 1% of nonzero path length at simulated 30 and 60 Hz. No overshoot, stuck input, stale selection or visible skating. |
| T5–6 | Head and feet remain visible on resize and rotation. No involuntary follow in reduced mode. Keyboard, touch, reading, focus return and 320 px layout pass. |
| T7 | Preserve content during context loss and retry. No accumulating loops, listeners or sustained resource growth across 20 cycles. |
| T8 | Three cold and warm starts each. Under 300 KB critical compressed JS and 2 MB initial 3D transfer. After 10 seconds of warm-up, three 60-second runs per device. Each meets rounded median 60 FPS desktop and ≥30 FPS mobile with p95 frame times ≤25 ms and ≤50 ms respectively. Inspect five-minute phone run. Record every miss. |

Keep chapter 21 LCP, INP, CLS, additional-world and thumbnail budgets for representative content. An isolated scene cannot validate them. Any missing physical evidence leaves the corresponding gate open. M3 requires the owner's acceptance of the results.

## Owner decisions and readiness

1. **D05** — Approve or revise the candidate pins, Node patch approach and test tooling. No installation has been authorized.
2. **D06** — Identify the desktop and physical phone, browser versions, refresh rates and network profile. Confirm the proposed measurement conventions in the run sheet. Approved numeric thresholds remain unchanged.
3. **D07** — Confirm natural perspective foreshortening of perfectly circular frames or request framing constraints. Recommend true circles and readable hero views.
4. **Implementation** — Explicitly authorize M2 separately when ready. D15 already covers architecture, sequence and prototype criteria. Production design, deployment and later milestones remain separate decisions.

**Status** — Documentation audited. Direct package metadata screened. Runtime compatibility, accessibility, device performance and real portfolio accuracy remain unverified. Development remains at 0%.
