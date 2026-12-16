# Development roadmap and verification

[Planning index](README.md) · [Requirements](requirements.md) · [Source tests and release criteria](delivery.md)

Sequence approved 16 December 2026. Each row needs owner approval before starting development. Each numbered item is a separate task. Read ranges inclusively. Run the applicable functional, accessibility, content and performance checks at each milestone, record results in [progress](progress.md) and carry forward regression tests. Document any inapplicable checks. A failed gate requires correction and retest or an explicit scope decision.

## 1.0 Foundation

| Stage and prerequisite | Tasks in order | Exit evidence and tests |
| --- | --- | --- |
| M1 Pre-production · current | 1. Extract baseline. 2. Audit scope, risks and permissions. 3. Agree prototype stack, devices and criteria. 4. Track missing material separately. | Reconcile all chapters, IDs, test cases and checklist. Review assumptions with owner. Authorize only the agreed next stage. |
| M2 Spatial feasibility · M1 prototype decisions | 1. Verify approved packages. 2. Build isolated test scene. 3. Exercise Z and controls. 4. Measure and review. | Pass [prototype protocol](prototype.md) or document a revision decision. Partial FR-003–008 and 023–026 coverage only. |
| M3 Design system and character · accepted M2 | 1. Approve wordmark, glasses, monogram, favicon, tokens and line icons. 2. Specify responsive components and states. 3. Finalize rig, forms and P0 clips. 4. Review blends. | FR-003–004. Compare silhouettes, gestures, contrast, focus, touch states, motion variants and triangle counts. Require owner visual review in all forms. |
| M4 Foundation · M3 contracts | 1. Generate routes and content schema with all zones. 2. Build index, direct pages, archive, settings and branded lite views. 3. Implement search, filters, error recovery and independent scene loading. 4. Test a new record. | FR-012–013, 016–017, 023–027. TC-007–010, 014–016, 019–020. Cold deep links, empty results/reset, storage denial, renderer failure and back navigation retain usable content. Validate invalid record rejection. |
| M5 Origin · M4 shell and M3 rig | 1. Assemble platform, identity, portals, paths, featured and professional nodes. 2. Compose skippable POINT ZERO. 3. Wire movement, Guided, Explore, touch, map, fast travel and camera. 4. Connect transition cancellation. | FR-001–008, 011, 028. TC-001–002, 009, 014–015, 018, 020. Skip from each beat, retarget and open menu mid-travel. Verify no trapping, forced wait or typing conflict. Retest portal destinations in M6–7. |
| M6 STROKE · M5 and approved example | 1. Build Creative Core and six zone anchors. 2. Transform to Creator. 3. Deliver reusable discovery, activation, Unfold, reading and closure. 4. Connect case study. | FR-009, 011, 014–016. TC-003, 006–007, 018. Compare creative palette and organic motion, verify immediate access, quiet reading, return focus and mobile preview. |
| M7 SYNTAX · M5, M6 exhibition contract and approved technical example | 1. Build System Core and seven anchors. 2. Transform to Engineer. 3. Show technical artifact and clearly labeled illustrative flow. 4. Connect all world pairs and map. | FR-010–011, 014–016, 028. TC-003–007, 016. Test all six directed world changes, interrupted loads, cached travel, form reset, map position and repeated disposal. |
| M8 Verified content · M4–7 and owner material | 1. Publish approved records to local candidate. 2. Link skills, biography, journey and services. 3. Verify web and PDF resume. 4. Connect approved inquiry service with privacy and abuse controls. | FR-013–022. TC-006–008, 011–015. Compare every claim and link to evidence. Test invalid, rejected, duplicate, timeout and accepted submissions in controlled delivery. Confirm matching resume versions and lite parity. |
| M9 Optimization and QA · integrated candidate | 1. Profile loading and rendering. 2. Tune tiers. 3. Run device, assistive technology, failure, dependency and content reviews. 4. Resolve blockers and rerun. | All P0 and NFR gates below. TC-001–016 and 018–020. No unresolved release blockers. TC-017 belongs to M11 unless Vision ships earlier. |
| M10 Release · accepted M9 | 1. Review metadata, crawl output and social previews. 2. Verify hosting costs, environment, monitoring and rollback. 3. Obtain launch approval. 4. Deploy only after approval and smoke test. | Sign off every chapter 30 row. Rehearse rollback. Verify direct URLs, fallback, cached assets, resume and controlled contact on target. Record field metrics when available. |

### Dependency notes for 1.0

- Start the permission inventory in M1. Obtain evidence for each example before its M6 or M7 review. M8 completes the wider portfolio. Never use a fabricated achievement to unblock a stage.
- M4 tests fallback, storage, error handling and routing with controlled failures. Repeat actual graphics loss and adaptive quality on integrated scenes in M5–9. M5 verifies portal selection and cancellation. Only M7 can close FR-011 and FR-028 across all three environments.
- M5–7 verify all chapter 11 shortcuts in context, focus exclusions, map markers, timing targets, living pathways and the directed transitions in chapter 13. Check chapter 12 component states and setting defaults as each feature lands. Keep optional controls hidden until functional.
- M9 needs an approved browser matrix, controlled contact destination and verified media. M10 requires an agreed host and rollback procedure. Verify preflight criteria before release, then record live checks separately. Field metrics remain pending until representative traffic exists.

## Subsequent releases

M11 includes Color Awakening, ASCII Matter, Dimensional Shift and Universe Pulse. Test connected reactions for bounded propagation, interruption and reduced-motion equivalents. M12 follows the reviewed M11 baseline. Test only the chapter 16 command allowlist and verify that echoes disappear when the sequence ends.

| Stage | Tasks | Acceptance |
| --- | --- | --- |
| M11 · 1.5 Living Universe after 1.0 | 1. Add opt-in audio and Vision. 2. Build Creator's Touch, Engineer's Command and Living Reality with line manipulation, color, ASCII and dimensional effects. 3. Add Fusion, genuine replay and spatial typography. 4. Extend behavior, Fourth Wall and populated zones. | FR-029–038. TC-017 in each world. Verify muted defaults, one canonical Fusion record, truthful process chronology, interruptibility, reduced motion and no loss of direct access. Repeat P0 suite and compare budgets. |
| M12 · 2.0 Experimental Universe after stable foundation | 1. Evaluate labs, procedural composition and bounded physics. 2. Add allowlisted commands. 3. Stage temporary echoes, advanced gestures, discoveries and approved playable demos. 4. Profile each experiment separately. | FR-039–045. Reject unknown input without execution. Verify exit, cleanup, touch, keyboard, static alternatives, no persistent duplicates and unchanged P0 routes. Disable failing experiments pending review. |

Use chapter 10 as the animation inventory. Proposed allocation is AN-01–07 and 09–12 for core movement and interaction, 16–17 and 20–21 for transitions and exhibits, 08, 13–15 and 18–19 for deeper behavior, 22 for later echoes. Jump remains optional for visitors. Confirm allocation before authoring.

## Quality gates

| NFR | Verification required |
| --- | --- |
| 001, 013 | Compare compressed transfers, frame distribution, responsiveness, layout shifts and resource counts to chapter 21. Test cold and warm loads, sustained mobile use, backgrounding and repeated world swaps. Record lab and field results separately. |
| 002, 003, 004, 010 | Test chapter 17 boundaries and orientation, zoom, keyboard only, visible focus, screen readers, reduced motion, contrast, touch, captions and errors. Complete project, resume and contact journeys without 3D. Review applicable WCAG 2.2 AA criteria manually alongside automation. |
| 005, 006, 016 | Add and remove a test record through documented steps. Verify template reuse, canonical links and no orphaned zones. Run type, schema and controller tests. |
| 007 | Interrupt navigation, fail media, deny storage, lose context and retry. Preserve route, readable status and active focus. |
| 008, 009 | Review exposed outputs, dependency reports, server validation, spam and rate limits, retention and consent. Verify no secrets, drafts or personal form data in client logs. |
| 011, 014, 015 | Inspect generated HTML, sitemap, canonical and social metadata, rights register and owner evidence. Reject unsupported claims and unlicensed assets. |
| 012 | Compare approved visual references across worlds, quality tiers, motion modes and fallback. Check round frames, legibility and project color fidelity. |

Proposed matrix covers Chrome, Edge and Firefox on Windows, Safari on macOS and iOS, Chrome on Android and tablet Safari. Record exact supported versions and hardware before sign-off. Automated browser coverage needs real-device confirmation. Block release on broken essential journeys, inaccessible content, identity violations, unverified publication, data exposure, unrecoverable crashes or missed agreed targets.

Retain chapter 25 cumulative ranges. Re-estimate after M2 measurements and the content audit. Do not add the three release totals together.
