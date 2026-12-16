# Pixel 6 Pro · Pending physical verification

No physical phone result is implied by the 412 × 892 desktop screenshot. Use a trusted USB cable and the local production build. Do not expose the server to the public internet.

## Connect

1. Start the [local production build](../README.md) on port 3000. On the phone, enable Android developer options and USB debugging only if comfortable doing so. Connect the cable and approve only your own laptop.
2. Open Chrome on the phone. On the laptop, visit `chrome://inspect/#devices` in Chrome. Enable USB discovery. Under Port forwarding, map device port 3000 to `127.0.0.1:3000` on the laptop and enable forwarding.
3. On the phone open `http://localhost:3000`. Alternatively, with Android platform tools already installed, use `adb reverse tcp:3000 tcp:3000` while connected. No Android SDK is required for the Chrome method.
4. Record Android and Chrome versions, orientation, viewport, refresh setting, battery saver, charging status, device pixel ratio, network path and local build ID. Use a 60 Hz comparison where available. Test portrait and landscape.

## Functional pass

- Tap all three marker buttons and empty floor. Retarget, sprint, stop, return home, wave and adjust. Rotate while moving. Inspect lens shape, feet, gestures, marker reachability and head clearance.
- Open Destinations during travel. Read all three descriptions without travelling. Verify close, focus, system motion preference, reduced-motion override, instant travel and lightweight return.
- Try TalkBack, browser zoom, large text, background and resume. Check the desktop keyboard path separately. Record clipping, lost focus, duplicated loops or failed input as defects.

## Performance pass

Use remote DevTools on the device tab. Leave screencasting off during recordings. Record whether instrumentation is active. Measure three starts with cache disabled, then three warm starts with caching restored. Keep network throttling consistent. Record encoded transfers separately from decoded sizes.

Use the [60-second run sheet](prototype.md) after a 10-second warm-up. Repeat three times. Capture the Performance timeline including frames. Record one-second frame counts, median FPS, p95 active frame interval, longest stall and paused durations. Exclude only deliberate pauses. Check at least 30 FPS median and at most 50 ms p95 in every run. The development Diagnostics average is useful for troubleshooting but cannot establish the production p95.

Repeat the route continuously for five minutes without cooling breaks. Compare minute one to minute five, noting resolution changes, heat, freezes and browser reloads. Save traces privately. Return this table with observations for review.

| Run | Median FPS | p95 ms | Worst ms | Paused s | Quality or visible defects |
| --- | --- | --- | --- | --- | --- |
| 1 | Pending | | | | |
| 2 | Pending | | | | |
| 3 | Pending | | | | |
| Five minutes | Pending | | | | |

Remove the forwarding rule when finished, or use `adb reverse --remove tcp:3000` if using adb. Disconnect and turn off USB debugging if enabled for this test.
