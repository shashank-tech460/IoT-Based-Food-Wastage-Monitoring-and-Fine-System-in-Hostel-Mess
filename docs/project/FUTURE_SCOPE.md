# Future Scope

> **Related documents:** [Known Limitations](KNOWN_LIMITATIONS.md) · [Security Policy](../../SECURITY.md) · [Testing](../guides/TESTING.md)

Everything on this page is **planned or suggested**. None of it is implemented yet.

---

## 1. Priority Roadmap

| Priority | Area | Improvement | Fixes limitation(s) |
|---|---|---|---|
| P0 | Security | Enforce authentication and admin role on all admin, sync and aggregate routes; stop accepting a role from public sign-up; never return password hashes | 34 |
| P0 | Security | Write and apply Firebase security rules; sign in the browser apps or route their writes through the backend | 35 |
| P0 | Privacy | Replace hard-coded configuration and sample personal data with placeholders and git-ignored files | 37 |
| P1 | Security | Remove the plaintext-password fallback, add rate limiting, restrict CORS, use HTTP-only cookies | 36 |
| P1 | Firmware | Add a `pulseIn` timeout, ignore 0 cm, debounce hand detection, fix the stray semicolons, add Wi-Fi reconnect | 3, 4, 5, 7 |
| P1 | Integration | Device sends an explicit "measurement done" flag so logout sync does not need a fixed wait | 11 |
| P1 | Fine logic | Keep a single source of truth for the fine calculation (backend) and remove the inactive/unused versions | 12 |
| P2 | Face recognition | Stop the scan loop on the first match; add liveness detection; allow several photos per student; cache descriptors | 18–21 |
| P2 | Configuration | Move `localhost` URLs and ports into environment files; add a face-server `.env.example`; declare the `mongodb` dependency | 13, 14, 27 |
| P2 | Data | Make `studentId` unique; fix `addWasteData`; use one MongoDB connection | 22, 23, 26 |
| P2 | Units | Calibrate with a known weight and label all screens with the same unit | 2 |
| P3 | Features | Real e-mail/SMS notifications; online payment integration; behaviour-based score | 24, 25, 29 |
| P3 | Frontend | Save profile changes, remove the mock dashboard fallback, fix asset imports and icons | 30–33 |
| P3 | Quality | Automated tests and a CI pipeline | 38, 39 |

## 2. Feature Ideas

| Idea | Description |
|---|---|
| Multi-bin support | One session node per device (for example `/devices/{binId}/session`) |
| Calibration screen | Admin enters a known weight; the device stores a new calibration factor |
| Per-meal or per-mess thresholds | Different limits for breakfast, lunch and dinner |
| Real-time dashboard | Use Firebase listeners or WebSockets to update charts live |
| Waste trends and reports | Weekly/monthly PDF reports for the mess committee |
| Gamification | Reward students with low waste instead of only fining high waste |
| Offline buffering on the device | Store measurements when Wi-Fi is down and upload later |
| Deployment | Containerise the services, use HTTPS and a hosted database |
| Hardware upgrade evaluation | Compare ESP32 or a camera on the device itself |

## 3. Documentation Follow-ups

| Item | Needed from the project team |
|---|---|
| Hardware models, capacity, wiring and power | Exact components and a schematic |
| Real-hardware test results | Confirmed measurements |
| Team contributions | Confirmed roles ([Contributions](CONTRIBUTIONS.md)) |
| Screenshots and prototype photos | Approved images without personal data |
| Repository license | A decision on the root license |
