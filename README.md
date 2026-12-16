# STROKE / SYNTAX · Production foundation

See [Phase 03 startup, architecture and verification](docs/phase-03.md). The current branch is foundation/phase-03. The preserved Spatial Z standalone prototype is on prototype/spatial-z. The instructions below refer to that archived branch.
# STROKE / SYNTAX · Spatial Z

Local Phase 02 study for owner review. No professional records, other worlds or production services.

## Run on Windows

Use Node 24 and npm. From the project folder, run the following in PowerShell. Omit the first command when using the existing installation.

```powershell
npm ci --engine-strict --strict-peer-deps --ignore-scripts
npm run build
npm run start
```

Open [the local prototype](http://127.0.0.1:3000). Use Ctrl+C to stop a foreground server. For development diagnostics, run `npm run dev -- --port 3001` and open [the development view](http://127.0.0.1:3001). Both commands bind only to this computer. Do not start a second server on a port already in use.

## Try it

- Click or tap open ground to travel. Select an A, B or C marker to visit a shape. The map button lists every description without travel.
- Click the grid or Tab to it before using WASD or arrows. Hold Shift to sprint or select Run. Escape stops focused grid movement. The lower-right control stops an active trip or resets Z when stationary.
- Try Wave and Adjust. Give a movement command during a gesture to interrupt it. Wait nine seconds at rest to see the idle adjustment.
- Open Settings for system, standard or reduced motion and a lightweight text view. In development, enable Diagnostics and close the dialog to resume sampling.

## Verification

```powershell
npm run typecheck
npm run lint
npm test
```

For the browser commands below leave the production server running on port 3000 and open another PowerShell in this folder. Tests use installed Chrome by default. Set `$env:BROWSER='msedge'` to test Edge. Set `$env:URL` to override the local test address. Use each browser separately for measurements.

```powershell
npm run e2e
node tests/load.mjs
node tests/cycles.mjs
node tests/capture.mjs
node tests/focus.mjs
node tests/benchmark.mjs
```

Capture and benchmark refresh the corresponding evidence files. The benchmark runs three timed routes with warm-ups. Keep the laptop awake, avoid other heavy tasks and record power settings. Lint uses TypeScript unused-code and control-flow checks plus Git whitespace checks. No separate lint dependency is required.

[Implementation and test report](docs/phase-02.md) · [Physical phone procedure](docs/phone-test.md) · [Blueprint documentation](docs/README.md)
