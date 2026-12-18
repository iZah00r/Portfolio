# Phase 10.2 · Chrome device checks

Windows Chrome, local production build. Browser automation used touch emulation, not physical hardware. Set URL to the production preview. Run node tests/aa.mjs with AXE pointing to standalone axe-core 4.10.3 axe.min.js (ignored test cache, no package changes). Run zoom.mjs, access-device.mjs, tab-restore.mjs (headed Windows Chrome), payload.mjs, fusion.mjs, lab.mjs and suspension.mjs from tests. Playback uses Vitest and an in-memory silent test stripe with WebVTT.

- 42 axe scans using WCAG A/AA tags through 2.2, no reported violations. Layout and control checks across 320×640, 375×667, 568×320, 844×390, 768×1024, 1024×768, 1440×900, 1920×1080 and 2560×1440. Eleven routes including all three worlds, lightweight index, demonstration index, Velocity, both Lab modes, About, Skills and Contact. Browser zoom at 200% and 400% on five routes. Reviewed compact Fusion screenshots and keyboard focus. Automated results do not establish WCAG conformance.
- Six exhibition rotations retained their zones. Keyboard, touch, Vision, Fusion, Lab, reduced motion, lightweight preference, unavailable WebGL, forced context loss and retry passed. Playwright focus emulation did not report real visibility. An isolated native Chrome run recorded hidden then visible, indexed draws steady at 2880 across one hidden second and 7380 after restoration.
- Cold network transfer including all resources and prefetches through opening and network idle, cache disabled, 1280×800. Origin 555511 B, STROKE 558610 B, SYNTAX 559599 B. All under 2000000 B with no failed HTTP responses. Includes deferred and initial JS together, not the critical JS subset.

## Physical Pixel 6 Pro · pending

1. Connect both devices to the same trusted Wi-Fi. In PowerShell run ipconfig and check the current Wi-Fi IPv4 address. From the project root run the following with that address. Allow private-network access only if prompted. Do not forward ports.

   `node node_modules/next/dist/bin/next start -H 10.32.248.157 -p 3033`

2. Open http://10.32.248.157:3033/ in Pixel Chrome. Check touch travel, Vision, Quick Access, increased text size, TalkBack and reduced motion. Rotate with Velocity open under /syntax?demo=1 → Simulation, exit, then test /stroke?demo=1 → Experiment. Background and resume Chrome. Verify that controls, focus and the active zone return.
3. For sustained pacing use Auto quality, normal motion and fixed brightness. Note battery, charging state, room temperature and phone warmth. Use desktop Chrome remote inspection via USB on a trusted computer. Select the Pixel tab at chrome://inspect/#devices. Run the following in its console on a single world. Move Z and toggle Vision every 15 seconds for five minutes. Avoid dialogs, switching tabs or navigation. Repeat separately for other worlds as needed.

```js
let start, last, samples = [], minute = 1
requestAnimationFrame(function sample(t) {
  start ??= t
  if (last) samples.push(t - last)
  last = t
  if (t - start >= minute * 60000) {
    const elapsed = samples.reduce((a,b) => a+b,0)
    samples.sort((a,b) => a-b)
    console.log({minute, meanRAF:1000*samples.length/elapsed,
      p95ms:samples[Math.ceil(samples.length*.95)-1]})
    samples = []
    minute++
  }
  if (minute <= 5) requestAnimationFrame(sample)
})
```

4. Compare first and fifth minute. Target at least 30 FPS and p95 at most 50 ms. These callbacks estimate pacing. Confirm actual frames with a short DevTools Performance trace. Record dimming, increasing warmth, warnings or slower interactions. Stop if a thermal warning appears. Disable USB debugging after testing and stop the LAN server with Ctrl+C. Check actual screen-reader announcements, captions on approved media and non-Chrome devices separately.
