# Pixel 6 Pro over local Wi-Fi

1. Join the laptop and Pixel to the same trusted private Wi-Fi. On Windows, run `ipconfig` and read the IPv4 address under the active Wi-Fi adapter. The address during verification was `10.112.39.42`. A DHCP change requires using the new address.
2. In the project folder, use the existing production build. Open a second PowerShell and run the following, replacing the address with the laptop's current Wi-Fi address. This starts a separate local listener on port 3003.

   ```powershell
   .\node_modules\.bin\next.cmd start --hostname 10.112.39.42 --port 3003
   ```

3. In Chrome on the Pixel visit `http://10.112.39.42:3003`. If the laptop can open this URL but the Pixel cannot, verify both devices' Wi-Fi network, guest-network client isolation and Windows Firewall. If prompted, permit Node on the trusted Private network only. Keep router port forwarding disabled. Stop this listener with Ctrl+C after testing.
4. Record the build ID (`Get-Content .next/BUILD_ID`), Chrome/Android versions, refresh rate, orientation, battery saver, charging state and device temperature warnings. Measure once at 60 Hz if available and report any other refresh setting separately. With a USB cable for DevTools inspection, use laptop Chrome's `chrome://inspect/#devices` to inspect the phone's **Wi-Fi URL**. Turn off screencasting. The page still loads through Wi-Fi.
5. Open the [sampler](mobile-sampler.js), copy its contents into a reviewed DevTools Sources snippet and run it on the phone tab. Warm up for ten seconds. In the Console run `await spatialSample(60)`, then perform the [timed route](../../prototype.md) on the phone. Save the returned data for each of three runs. It records browser animation-frame intervals, per-second counts, median FPS, p95, worst interval and deliberate dialog pauses. Keep the phone awake and the page visible. Repeat a run interrupted by a screen lock.
6. Run `await spatialSample(300)` and continuously repeat the route for five minutes. Save all five minute summaries. Compare the first and fifth minutes, note stutter, heat, reloads and loss of input. The acceptance targets per 60-second run are ≥30 median FPS and ≤50 ms p95. Compare the numbers with visible gait and responsiveness. Keep a Performance trace for any missed target.
7. Test large text, TalkBack, reduced motion, orientation during movement, cancelling, direct destination reading and lightweight mode. Record pass, fail or untested for each. For transfer sizes and timed starts use the [existing phone worksheet](../../phone-test.md).
