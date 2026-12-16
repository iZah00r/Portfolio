# Interface, motion and accessibility

[Planning index](README.md) · Master Blueprint v1.0 · 15 December 2026

Source transcription grouped by subject. Proposals retain their original status.

## 12 · UI/UX specification

*PDF 10–11*

| Region | Content |
| --- | --- |
| Top left | Monogram and Origin access |
| Top center | Current world/location |
| Top right | Index and menu |
| Center | 3D environment |
| Bottom left | Universe map |
| Bottom center | Contextual hints |
| Bottom right | Quick Access and settings |
| Overlays | Project labels and descriptions |

Global index: Origin, Selected Work, STROKE, SYNTAX, Skill Constellation, Behind the Line, Journey Line, Services, Resume, Contact. Interface components: buttons (default, hover, focus, pressed, disabled, loading); artifacts (inactive, nearby, selected, loading, expanded); portals (inactive, available, focused, transitioning); navigation (default, active, focused); tooltips; dialogs; forms (empty, editing, validating, success, error); media (loading, ready, playing, paused, unavailable); notifications; settings. Immediate feedback, consistent controls, reversible actions; animations never delay menus or forms.

| Setting | Options | Default |
| --- | --- | --- |
| Navigation | Guided / Explore / Quick Access | Guided |
| Graphics | Auto / Low / Medium / High | Auto |
| Sound | On / Off | Off |
| Motion | Standard / Reduced | System preference |
| Hints | On / Off | On |
| Reading theme | Light / Dark / System | System |
| Vision Mode | On / Off | Off |
| Lightweight | Enabled / Disabled | Capability or preference |

Local preferences without account; optionally remember last world and recent projects. First visit: character notices visitor and gestures toward portals; contextual hints, no compulsory tutorial.

## 13 · Loading, animation and transitions

*PDF 11–13*

| POINT ZERO timing | Sequence |
| --- | --- |
| 00–01s | Single point |
| 01–02s | Living stroke |
| 02–03s | Character construction |
| 03–04s | Circular glasses and awakening |
| 04–05s | Notices visitor and manipulates line |
| 05–06s | Platform and geometry emerge |
| 06–07s | Name and professional identity |
| 07–08s | Portals and navigation |

Skippable, approximately eight seconds maximum, independent of real loading. Returning visits shorter. Living Line progress only when measurable; indeterminate otherwise. Failed assets offer retry or alternative. Loading variants: glasses formation, character assembly, design strokes, computational symbols, project skeleton, small background indicator.

| Transition | Behavior |
| --- | --- |
| Origin to STROKE | Creative Expansion: stroke expands into creative geometry |
| Origin to SYNTAX | Reality Compilation: symbols deconstruct and recompile |
| STROKE to SYNTAX | From Form to Function: curves become computational connections |
| SYNTAX to STROKE | Structured geometry unfolds into expressive forms |
| Either to Origin | Collapse into Universal Line |
| Fast travel | Travelling stroke or symbols |
| Fusion | Temporary convergence |

| Animation | Proposed duration |
| --- | --- |
| Button feedback | 100–180 ms |
| Hover and tooltip | 150–250 ms |
| Panels | 250–400 ms |
| Project preview | 400–800 ms |
| Artifact transformation | 800–1,500 ms |
| World transition | 1.5–4 seconds |
| Flagship intro | Up to approximately 8 seconds |

Additional targets: cursor 80–150ms, glasses 600–1000ms, gesture 400–1200ms, fast travel 400–900ms, Fusion 2–4s. Easing: controlled ease-out UI, organic springs STROKE, precise acceleration SYNTAX, smooth camera, linear data. Typography assembles, strokes construct, headings morph; body stable. The Unfold reveals exhibitions. Ambient living typography, breathing lines, data flow; quiet while reading. Optional cursor dot/circle/square/brackets/crosshair, standard pointer available. Microinteractions: drawn underline, click compression, menu unfold, hover, map path, portal response, toggle, download, success/error, tooltip, focus. Normal scroll storytelling, no hijacking. About timeline, resume assembly, contact connection with actual success only. 404 Broken Connection: clear return/retry/fallback. Sound off by default; soft taps, drawing, paper, computational clicks, pulses and confirmation tones; no compulsory music/dialogue. Reduced motion: direct destinations, stable camera, static content, ambient off.

## 17 · Responsive design

*PDF 16*

| Viewport | Proposed width |
| --- | --- |
| Small mobile | 320–479 px |
| Mobile | 480–767 px |
| Tablet | 768–1023 px |
| Laptop | 1024–1439 px |
| Desktop | 1440–1919 px |
| Large desktop | 1920 px and above |

| Requirement | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| 3D | Full | Adaptive | Optimized |
| Controls | Mouse/keyboard | Touch | Touch |
| Camera | Dynamic | Assisted | Simplified |
| Exhibitions | Spatial | Adaptive | Focused |
| Physics | Selective | Limited | Limited/off |
| Effects | Device dependent | Adaptive | Reduced |
| Content | Complete | Complete | Complete |
| Quick Access | Available | Available | Prominent |

Dedicated mobile composition, large touch controls, readable content, no keyboard required. Breakpoints provisional; test actual devices.

## 18 · Accessibility

*PDF 16*

Target WCAG 2.2 AA for applicable interfaces and content, subject to testing. Keyboard essential actions; semantic HTML and screen reader labels; reduced motion system preference and override; applicable contrast; visible focus; sufficient touch targets; media alt text/captions/transcripts; accessible form labels and errors; color never sole signal; consistent navigation; skippable animation. Complete branded lightweight portfolio when WebGL unavailable, graphics context fails, performance inadequate or user prefers simplicity. Not inferior content. Essential information always available without Vision Mode or gameplay.
