# Phase 03 · Production application foundation

**Ready for owner review.** D17 adopts the owner's revised sequence. Accepted Spatial Z lives on `prototype/spatial-z` at c44fac3. Foundation branch `foundation/phase-03` starts there. 34b4b42 records the first working shell, routes, preferences and font integration. See the branch tip for final verification changes.

## Run and review

On Node 24, run `npm ci --engine-strict --strict-peer-deps --ignore-scripts` if dependencies are missing. Run `npm run build`, then `npm run start -- --port 3014`. Open [Origin](http://127.0.0.1:3014), [world directory](http://127.0.0.1:3014/stroke), [professional index](http://127.0.0.1:3014/lite) and [case study fixture](http://127.0.0.1:3014/work/layout-study). For component review use `npm run dev -- --port 3013` and [the development showcase](http://127.0.0.1:3013/showcase).

[Desktop](evidence/03/origin.png) · [Tablet](evidence/03/tablet.png) · [Mobile viewport](evidence/03/mobile.png)

## Acceptance record

| Milestones | Result |
| --- | --- |
| T1–2 | Preserved prototype and source evidence. Added palette and semantic tokens, focus treatment, motion and spacing, three OFL-licensed local font families with compressed Latin webfonts. |
| T3–4 | Built all 14 route patterns and shared shell. Semantic links, index rows, panels, world cards, native dialog, labeled selects, pressed toggle, status and error components. Showcase opens in development and returns HTTP 404 in production. |
| T5–6 | URL determines active world, destination and history. Local preferences store navigation, quality, motion, theme, sound, hints and lightweight mode. Guided supports pointer destinations. Explore adds manual input. Quick Access and lightweight skip scene mounting. One opt-in preview reuses the approved character, camera, floor, animation and disposal systems. |
| T7 | Local typed content includes case-study blocks, technologies, skills, career, services, categories, rights, alt text, related IDs and SEO. Publication validator checks identity, fields, cover evidence, zone mappings and references. One explicitly labeled fixture exercises both disciplines. All thirteen zones represented. |
| T8 | Keyboard skip, native dialog Escape/focus return, accessible labels, system motion and override, theme, independent text navigation. Chrome viewport tests at 320, 768, 1440 and 1920 px. JS-disabled case-study reading passed. |
| T9 | Static HTML, metadata, OG and social card fields, Person JSON-LD, conditional canonical origin, sitemap and robots. All current pages are previews. Unknown sections and slugs return 404. Graphics failure preserves navigation and supports retry. Route and global error boundaries included. |
| T10 | Production build, strict compiler/whitespace lint and 17 unit tests passed, including the original 14 prototype tests. Browser checks exercised routes, history, storage persistence, reduced motion, lightweight mode, actual context loss and unsupported WebGL. Twenty mount/teardown cycles reached zero active contexts each time. |

## Measurement

[Transfer and page metrics](evidence/03/measurements.json) · [Frame sample](evidence/03/scene-frame-sample.json)

Headless Chrome on Windows, production loopback build. The 1440 × 900 browser run transferred 144,358 compressed bytes of critical JS against a 300,000-byte target. Launching the 3D preview added 249,478 JS bytes against the 2 MB initial 3D budget. Fonts are separate resources. Lab LCP reached 172 ms and CLS was 0.0184 rounded up. Sampled Event Timing entries reached 32 ms. Field INP and representative real-user percentiles remain pending. The integrated scene also received a ten-second idle frame scheduling sample at 1280 × 800. See the raw per-second counts. Phase 02's longer movement benchmarks are filed separately.

## Architecture and scope decisions

- The application uses one shared registry for professional section routes. The root shell supplies true links, persistent preferences and independent recovery. `foundation/catalog.ts` validates records on module evaluation during build. Drafts stay out of published lists. `foundation/seo.ts` accepts an explicitly configured SITE_ORIGIN for future canonical URLs.
- The client-only study is the sole rendering entry. Scene resources load on request. Motion controllers own frame-rate state. Context handles infrequent settings changes. The development diagnostics and the settings/controls are outside the canvas.
- Local structured data and a compact validator meet current authoring needs. No new npm dependencies. Deferred Zustand, GSAP, Motion, Drei and Tailwind because existing state, procedural animation, Three primitives and CSS cover their tasks. Deferred Zod and MDX until authoring needs extend beyond typed records. Retained the approved compiler-based lint. ESLint and Prettier remain optional tooling decisions.
- The world directory links and active URL are the integration points for later map/HUD work. Sound preference defaults off. Audio playback, Vision and final world assets await their corresponding milestones. Native buttons, links and selects cover present interactions. Tabs and custom tooltips can be added when a real workflow needs them.
- The approved brand families are locally hosted under `public/fonts` with per-family licenses. Webfonts use Latin subsets with system fallbacks for other scripts. The hero construction diagram and world cards are interface illustrations. They do not establish final brand art.
- The showcase guard and route generation were tightened after an initial test found a streamed missing page could send HTTP 200. Final production checks returned HTTP 404 for /showcase, /missing and /work/missing.

## Asset conventions

Keep reusable brand SVGs, fonts and shared icons separate from project and world assets. Use lowercase descriptive filenames for new assets and stable project/world IDs in directory names. Store future project images and video posters with their record and permission, export appropriately sized renditions, target thumbnails under 200 KB and request high-resolution media on demand. Each model/texture/material/animation belongs to a world or shared resource owner. Load on entry, release after last use and verify teardown. Track source/license for fonts, media and opt-in audio. Do not publish private originals. The designer owns brand approval, the content owner verifies rights and descriptions, and the scene owner profiles and disposes exports.

## Open acceptance items

Physical Pixel 6 Pro sustained rendering, human TalkBack/screen-reader review and full WCAG audit remain open. The tests use a desktop browser for mobile layouts. Authentic content, domain, downloadable resume, inquiry delivery and production art require owner material or later authorization. Error and loading boundaries exist. The automated suite did not inject a root-layout exception, exercise every network timeout or establish field vitals.

Phase 04 is ready for planning review after the owner accepts the visual hierarchy, professional navigation and character integration. Production character development requires separate authorization.
