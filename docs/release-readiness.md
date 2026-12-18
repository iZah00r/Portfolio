# Phase 10.4 · Release readiness

**Not Ready for public release.** The local preview is ready for owner review. No confirmed application blocker required a code change. Content, public indexing and acceptance gates remain open. No deployment was attempted.

Tested application revision `0c0dcc0` on Windows, Node 24.13.1, local Next production server. [Acceptance criteria and TC-001–020](delivery.md) govern this review. The [long-term inventory](checklist.md) includes future scope.

## Acceptance results

| Result | Evidence and limits |
|---|---|
| Pass · engineering | All 38 Vitest tests across 9 files, type checking, lint, dependency tree, production build (19 static pages) and both npm E2E scripts passed. |
| Pass · routes and experiences | Chrome and Edge each checked 36 HTML routes and query variants with scripting disabled, 98 distinct link targets including fragments, 13 demo exhibitions in 14 placements, timelines and direct case links. Velocity shared one case. No broken targets, unexpected HTTP errors or console errors detected in the integrated runs. The mail link was checked without sending. |
| Pass · interactions | TC-001–009, 014, 016–018 and 020 covered by combined checks. POINT ZERO, skipping, guided and manual travel, camera, gestures, interruption, both portals, Vision, Fourth Wall, Living Universe, Fusion, labs, search, preferences, lightweight mode and WebGL retry worked. A transient landing missed by polling was confirmed by recording state changes on both browsers. |
| Pass with limits · accessibility and devices | 44 axe scans found zero violations. Chrome layouts 320–2560 px, rotation, touch emulation, 200% and 400% zoom, keyboard focus, reduced motion and real playback of the captioned test stripe passed. TC-015 physical testing and full WCAG 2.2 AA assessment remain open. |
| Pass · lifecycle | Two 20-cycle checks. Mixed-world exits released every active context, with 381 listeners at cycles 5 and 20. Vision toggles 2–10 and three repeated exhibition closes showed stable WebGL buffer counts. Native Chrome indexed draws stayed at 2,880 while hidden and reached 7,650 on return. |
| Pass · preview safeguards | Titles, descriptions, Open Graph titles and noindex checked. Robots disallows crawling, sitemap contains no URLs and no canonical was emitted without SITE_ORIGIN. Demos and the fixture stay outside default listings, but direct URLs are accessible. No phone or PDF download was published. Noindex does not enforce privacy. |
| Pass with limits · security | npm audit reported zero known vulnerabilities. A pattern scan of 209 source and generated text files found no matching credentials. No public PDF or source map found. Reviewed profile JSON-LD, terminal allowlist, search escaping and project URL validation. No penetration test, history-wide secret audit or host review. |

## Defects and unmet gates

- **High · publication blocked.** Zero verified projects are published. Public professional text is provisional, club dates remain pending and media rights need sign-off. The unapproved CV is correctly withheld (TC-013 unverified). Contact is mailto only. Form validation and confirmed submission (TC-011/012) are absent and delivery is unverified.
- **High · deployment blocked.** Preview robots, sitemap and global noindex are unsuitable for discovery. Setting a domain alone will not enable indexing. Production canonicals, approved-page sitemap coverage, search directives, hosting, HTTPS and rollback require authorization and verification.
- **Medium · missing-page status.** TC-019 recovery links work. Unknown single segments such as /unknown return HTTP 200 with the noindex recovery page. Unknown case studies and the production showcase return 404. Resolve the soft 404 before enabling indexing.
- **Medium · test debt.** All 34 pre-existing browser scripts ran. 21 passed and 13 failed on superseded prototype and foundation expectations (Idle status, Destinations, earlier WebGL wording and old homepage link). These are failures, not waivers. Separate archived checks from the active suite before making the full set a release gate. The additional [integrated test](../tests/release.mjs) passed in Chrome and Edge.
- **Low · pacing.** Short Lab and Fusion opening samples reached 59 FPS, below the 60 FPS target. No visual or quality changes made.

## Production measurements

Headless Chrome 159, Intel UHD, unthrottled localhost. One 60-second desktop run per world after warm-up, plus 12-second phone-sized runs on the same GPU. [Method](evidence/phase10.md) and [raw results](evidence/10.4/performance.json).

| World | Desktop FPS / p95 | Emulated FPS / p95 | Complete cold transfer |
|---|---|---|---|
| Origin | 60 / 16.9 ms | 60 / 16.9 ms | 556,706 B |
| STROKE | 60 / 16.9 ms | 60 / 16.9 ms | 560,965 B |
| SYNTAX | 60 / 16.9 ms | 60 / 16.9 ms | 560,784 B |

Peak critical JS 157,186 B against 300,000 B. All transfers below 2 MB. The foundation script labels all loaded JS as critical, including the deferred renderer. The split above uses HTML script tags. Largest sampled LCP 1.04 s, CLS below 0.002 and maximum sampled interaction duration 128 ms in the performance runs. Interaction samples do not establish field INP. [Suite, links and payload](evidence/10.4/results.json) · [Resource checks](evidence/10.4/resources.json).

## Final owner checklist

- [ ] Approve factual profile, services, employment dates, email and representative real projects with permissions. Supply an approved resume or accept an HTML-only scope. Confirm the inquiry path and test delivery.
- [ ] Decide which demos and fixtures may remain reachable. Keep demonstration pages noindex and out of professional listings.
- [ ] Complete [Pixel 6 Pro sustained, thermal and TalkBack checks](evidence/phase10-2.md), Firefox, Safari/iOS, desktop screen reader, manual contrast, keyboard, captions and approved media review.
- [ ] Resolve or explicitly accept remaining defects and measurement gaps. Verify field vitals when a representative audience exists.
- [ ] Approve domain, brand clearance, host, privacy, caching, security headers, monitoring and rollback. Verify release metadata on the intended origin. Authorize deployment separately.
