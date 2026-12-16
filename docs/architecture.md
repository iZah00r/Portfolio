# Architecture · Approved 16 December 2026

[Planning index](README.md) · [Source candidates and budgets](technical.md)

## Recommended stack

| Area | Choose for initial delivery | Reason and boundary |
| --- | --- | --- |
| Shell | Next.js App Router, React, strict TypeScript, CSS Modules and custom properties | Generate public HTML at build time. Keep the contact endpoint dynamic. Share brand tokens across DOM and scene. |
| Rendering | Three.js via React Three Fiber, one lazily mounted canvas | Declarative world composition with imperative frame updates. Test the real integration in the prototype. |
| Motion | Procedural joint transforms and Three.js animation mixer for authored clips, CSS for UI | One clock for character, paths and camera. Revisit an animation library only if complex sequencing warrants it. |
| State | URL, local React state and a typed controller with explicit events | Avoid per-frame React renders. Add a store only if measured coordination problems emerge. |
| Content | Local structured records validated with Zod at build time, typed case-study blocks | One source for HTML, search, metadata and scene references. Consider trusted MDX only for richer editorial needs. |
| Production art | Figma for design review, Blender to GLB for authored animation if the rig test supports it | Keep flexible line effects procedural. Track licenses, exports and compression. |
| QA and delivery | Vitest, Playwright, manual device and assistive technology review, Git, hybrid hosting with static caching | One application and one inquiry endpoint. Repository provider, delivery provider, monitoring and host require separate selection. |

Defer Drei, Tailwind, Zustand, GSAP/Motion, Rapier, CMS, analytics and paid infrastructure. Guided travel across known paths needs no dynamics engine. A custom renderer without Fiber would reduce framework coupling but require manual lifecycle integration. Reconsider only if profiling shows the adapter is material. No versions chosen. Before installation verify runtime and peer compatibility, supported browsers, licensing, maintenance, vulnerabilities and transfer cost. Record approved exact versions and lockfile strategy.

## Proposed module boundaries

| Area | Owns | Contract |
| --- | --- | --- |
| app | All 14 route patterns in chapter 19, layouts, metadata, error pages | Resolve route to published content without importing the renderer into critical HTML |
| content | Validation, publication gate, archive, index, skills, career and services | Emit sanitized published records and lightweight ID manifests. Reject duplicate IDs/slugs and missing references. |
| ui | Semantic navigation, forms, map alternative, dialogs, preferences, media | Dispatch destination and cancel intents. Restore focus on close. Read effective settings even when storage is unavailable. |
| experience/runtime | World, assets, quality, sound and transition lifecycle | Own one frame loop and per-world resource leases. Expose readiness, failure and progress to UI. |
| experience/systems | Z controller, animator, behavior, camera, navigation, selection and proximity | Consume input intents and elapsed time. Return position, selection and completion events independent of route rendering. |
| experience/worlds | Origin, STROKE and SYNTAX manifests, paths and zone anchors | Compose shared geometry, Infinite Line, creative and computational transformations and perception effects |
| exhibitions | Artifact templates, presentation, process, Fusion and professional knowledge links | Resolve one project ID into either perspective. Deep Dive always resolves to the same canonical URL. |
| server/contact | Validate, limit, filter spam and pass inquiries to an approved delivery service | Return explicit accepted, invalid, limited or unavailable outcomes. No client secrets or message bodies in telemetry. |

These are logical boundaries within one repository. Introduce each only when its milestone needs it.

## Audit clarification · 16 December 2026

See the [readiness report](readiness.md) for dependency candidates. The inquiry endpoint and isolated prototype are outside the 14 visitor route patterns. Do not publish a test route. Keep scene imports behind a client-only boundary. Never put the professional navigation inside a canvas, renderer error boundary or scene loading gate.

| Entry | Independent HTML responsibility |
| --- | --- |
| `/`, `/stroke`, `/syntax` | Identity or world introduction, text destinations, linked work and persistent index. The scene enhances these pages. |
| `/work`, `/work/[slug]`, `/archive` | Browseable links, case-study body and authorized media. Filters can enhance a readable list. |
| `/skills`, `/about`, `/experience`, `/services` | Verified lists, narrative, chronology and services with real cross-links |
| `/resume`, `/contact` | Web resume, accessible PDF link and independently usable form with server feedback |
| `/lite`, `/lab` | Lightweight entry links to the same canonical pages. Provide readable experiment descriptions when approved for release. Never publish empty routes as working destinations. |

Test every published pattern from a cold visit with the renderer blocked, then with it failing after selection. Compare headings, project IDs, links, media alternatives and actions to the enhanced version. Repeat by keyboard and touch. Inspect raw HTML with JavaScript disabled for identity, real links and case-study text. Full interaction parity is required without 3D. No-JavaScript enhancements beyond basic reading and navigation require a separate scope decision. A fully static deployment would require a separately approved inquiry handler.

## Critical flows

1. **Direct visit.** Generate semantic content and real links first. A case study never bootstraps a world by default. Keep filters in the URL, selected project by ID, and reading position on return. Lightweight mode follows each deep link. Keep canonical content URLs stable.
2. **Enter a world.** Resolve preference and capability. Load only the active scene after the shell is usable. Select a destination through map, keyboard or pointer. Start a cancellable transition with a generation ID. Only the newest request may commit. Back, Skip, Quick Access and errors cancel pending work. Ignore stale results and release their resources.
3. **Read.** Quiet Z, suspend scene inputs and unnecessary frames, move focus to the presentation, retain browser scroll. Escape closes the active layer first. A URL visit works without prior selection. Restore originating control or a sensible heading.
4. **Degrade.** Cap pixel ratio, simplify shadows and effects, reduce detail under sustained load. Use a recovery delay to avoid oscillation. Stop hidden work. On context loss preserve route and settings, offer lightweight immediately and retry explicitly. Clear listeners and timers, dispose unshared geometry, materials and textures, release shared resources on last use.
5. **Publish.** Verify chapter 14 fields, media descriptions, permission, role and claims. Exclude drafts from every public output including client bundles, search and sitemap. Add a project by validating its record, mapping zone IDs and artifact type, inspecting both access paths and checking metadata and links. A new project of an existing type requires no scene logic change.
Phase 03 implementation: [module boundaries, validation, asset conventions and dependency decisions](phase-03.md).
