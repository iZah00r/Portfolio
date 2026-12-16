# Technical design candidates

[Planning index](README.md) · Master Blueprint v1.0 · 15 December 2026

Source transcription grouped by subject. Proposals retain their original status.

## 19 · Proposed technical architecture

*PDF 16–18*

| Layer | Recommendation |
| --- | --- |
| Web framework / UI | Next.js / React |
| Language | TypeScript |
| 3D | Three.js / React Three Fiber / Drei |
| Animation | GSAP or Motion; procedural and skeletal character animation |
| Physics | Rapier where necessary |
| State | Zustand |
| Styling | CSS and Tailwind CSS |
| Modeling / assets | Blender / glTF or GLB |
| Design | Figma |
| Content | Structured data and MDX initially |
| Validation | Zod or equivalent |
| Testing | Vitest / Playwright |
| Version control | Git / GitHub |
| Hosting | Static or hybrid hosting, CDN and storage |

Check versions, compatibility and licenses before implementation. Architecture: browser → application shell (routing/settings/state) → 3D experience and semantic professional UI → universe systems and content system → shared assets/contact/analytics → hosting/CDN/storage. Server-render or statically generate professional HTML; progressively load client 3D independently. Character reusable articulated rig, flexible limbs, authored clips and procedural positioning; separate advanced effects where feasible. Proof of concept required. Local structured content initially; headless CMS later if justified. Minimal backend: contact, spam protection, optional privacy-conscious analytics and protected integrations. No client secrets; server validation and rate limits.

| Module | Responsibility |
| --- | --- |
| Application Shell | Routing, layout, lifecycle |
| Universe Manager | World lifecycle |
| Character Controller / Animator | Movement, interaction, animation blending |
| Behavior Manager | Contextual and idle reactions |
| Camera Controller | Tracking, focus, cinematics |
| Navigation Manager | Guided travel and destinations |
| Interaction Manager | Selection, proximity, activation |
| Transition Manager | World and exhibition transitions |
| Exhibition Manager | Artifact presentation |
| Asset Manager | Loading, caching, disposal |
| Performance Manager | Adaptive quality and rendering |
| Content Manager | Projects and professional information |
| Settings Manager | Local preferences |
| Audio Manager | Optional sound |
| Accessibility Layer | Alternative controls and content |
| Contact Service | Validated inquiries |

| Route | Purpose |
| --- | --- |
| / | Origin and introduction |
| /stroke | Design World |
| /syntax | Development World |
| /work | Selected Work and Project Index |
| /work/[slug] | Case study |
| /skills | Capabilities |
| /about | Behind the Line |
| /experience | Journey Line |
| /services | Services |
| /resume | Resume |
| /archive | Archive |
| /lab | Experiments |
| /contact | Contact |
| /lite | Lightweight entry |

Lightweight preference applies to individual routes too.

## 20 · Asset and animation requirements

*PDF 18–19*

| Asset category | Inventory |
| --- | --- |
| Character | Base model, rig, circular glasses, Explorer/Creator/Engineer materials |
| Geometry | Reusable lines, curves, points, primitives |
| Origin | Platform, portals, professional nodes |
| STROKE | Creative Core, six zone identities |
| SYNTAX | System Core, seven zone identities |
| Pathways | Living strokes and computational connections |
| Exhibitions | Reusable artifact templates |
| Typography and icons | Display, UI, technical fonts; line icons |
| Project media | Screenshots, artwork, videos, diagrams |
| Audio | Optional original or licensed effects |
| Brand | Logos, monogram, favicon, wordmark |
| Fallback | Static compositions and project previews |

Modular reusable lightweight licensed assets, consistent names, simple geometry/materials rather than complex textures. P0: idle/walk/turn/stop/basic interaction, glasses adjustment/welcome, portal and basic transitions, artifact reveal. P1: Creator's Touch, Engineer's Command, Vision Mode, line manipulation, Fusion, process replay. P2: echoes, advanced fourth wall, procedural transformations, Easter eggs.

## 21 · Performance and optimization

*PDF 19–20*

| Metric | Planning target |
| --- | --- |
| LCP | ≤ 2.5s |
| INP | ≤ 200ms |
| CLS | ≤ 0.1 |
| Desktop rendering | 60 FPS on capable devices |
| Mobile rendering | 30–60 FPS adaptive |
| Frame time at 60 FPS | 16.7 ms |
| Critical JS | Aim under 300 KB compressed |
| Initial 3D payload | Aim under 2 MB |
| Additional world assets | Aim under 3 MB per world |
| Character geometry | Aim under 20,000 triangles |
| Typical thumbnail | Aim under 200 KB |
| High-resolution media | On demand |

Targets unmeasured; evaluate Core Web Vitals at appropriate real-user percentile and define reference devices. Lazy loading, code splitting, instancing, compression, adaptive pixel ratio, frustum culling, resource disposal, selective lighting, limited post-processing, on-demand rendering, optimized media, background-tab handling.

| Feature | Low | Medium | High |
| --- | --- | --- | --- |
| Shadows | Off/simple | Limited | Enhanced |
| Geometry | Reduced | Balanced | Full |
| Particles | Minimal | Selective | Enhanced |
| Post-processing | Off | Minimal | Selective |
| Physics | Off/limited | Selective | Advanced experiments |
| Character detail | Simplified | Standard | Enhanced |
| Resolution | Adaptive | Adaptive | Higher where feasible |

Automatically reduce quality when sustained performance inadequate; manual override.

## 22 · SEO and discoverability

*PDF 20*

Unique titles, descriptions, semantic headings, human-readable project URLs, sitemap, appropriate robots directives, canonical URLs, project Open Graph, appropriate Person/CreativeWork structured data, alt text, internal links and server-rendered content. Natural professional positioning in creative development, software engineering, full-stack, UI/UX, game design/development and AI. No keyword stuffing or unsupported claims. Flagship social previews use consistent glasses identity, Living Z and world palettes.
