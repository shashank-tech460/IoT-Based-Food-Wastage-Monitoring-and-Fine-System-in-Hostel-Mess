# Known Limitations

> **Related documents:** [Features](../overview/FEATURES.md) · [Future Scope](FUTURE_SCOPE.md) · [Security Policy](../../SECURITY.md) · [Troubleshooting](../guides/TROUBLESHOOTING.md)

Smart Sentinel is an academic prototype. This page lists its known limitations honestly, in plain English. Each item was found by reading the source code.

---

## 1. Hardware and Firmware

| # | Limitation | Why it matters | Source |
|---|---|---|---|
| 1 | Calibration factor is fixed in code; the scale tares only at power-on | Readings drift; recalibration needs re-flashing | `Sem5_Edai2.ino` lines 108–109 |
| 2 | The measurement unit is not stated in code and the UIs disagree (grams vs kg) | Values may be misread | [Units](../technical/WASTE_AND_FINE_LOGIC.md#7-units-unverified) |
| 3 | The ultrasonic reading has no timeout; "no echo" is read as 0 cm | Sessions can start or stop by themselves | line 138 |
| 4 | No debounce on hand detection | Holding a hand near the bin toggles the session repeatedly | lines 165–182 |
| 5 | Two Firebase reads have a stray semicolon after `if (...)` | A failed read can leave a stale value in the waste total or threshold | lines 223, 228 |
| 6 | Waste is calculated with absolute values | Removing items is also counted as waste | line 214 |
| 7 | Wi-Fi connection blocks at start-up; no reconnect, retry or offline storage | The bin stops working without network; data can be lost | lines 58–64 |
| 8 | The fine rate (× 10) is in the firmware | Changing it requires re-flashing the device | line 244 |
| 9 | Hardware models, load-cell capacity, power design and wiring are not documented | The hardware cannot be reproduced exactly from the repository | [Hardware](../hardware/HARDWARE_DOCUMENTATION.md#6-hardware-information-not-available) |

## 2. Integration and Architecture

| # | Limitation | Why it matters |
|---|---|---|
| 10 | One shared `/lastDetected` node in Firebase | Only one bin, one kiosk and one session at a time |
| 11 | Logout sync waits about 6 s and polls instead of using a confirmation from the device | Slow; two quick sessions can overwrite each other |
| 12 | Fine logic exists in three places with different formulas and defaults; the backend processor is inactive | Confusing; risk of double counting if the processor is ever triggered ([details](../technical/WASTE_AND_FINE_LOGIC.md)) |
| 13 | The kiosk uses hard-coded `http://localhost:5000` addresses | The kiosk must run on the same computer as the backend |
| 14 | Photo sharing depends on matching database names in two separate `.env` files | Misconfiguration silently breaks face recognition |
| 15 | Firebase `/students/{id}` data is never copied to MongoDB | Duplicate, possibly outdated data in Firebase |
| 16 | Runs on `localhost` only; no deployment, HTTPS or production configuration | Not ready for real-world use |

## 3. Face Recognition

| # | Limitation | Why it matters |
|---|---|---|
| 17 | One reference photo per student; accuracy depends on lighting and camera | False rejections or false matches |
| 18 | No liveness detection | A photo of a student may be accepted |
| 19 | Only the first detected face is used | With several people in view, the wrong student may be chosen |
| 20 | The face gallery is rebuilt in the browser every time the page loads | Start-up becomes slow as students increase |
| 21 | The scan loop keeps running after a match during the 3-s countdown | Many duplicate Firebase writes and backend requests |

## 4. Backend and Data

| # | Limitation | Why it matters |
|---|---|---|
| 22 | `studentId` is not enforced as unique | Duplicate IDs would break face matching and sync |
| 23 | The admin "add waste" endpoint does not save monthly data (bug); no UI uses it | Wrong data if it is used |
| 24 | No code calculates the score from behaviour | The status labels (Excellent/Good/Warning) are not meaningful |
| 25 | "Send warning" only writes to the server log | Students are not actually notified |
| 26 | Two separate MongoDB connections; default configuration can split data across databases | Confusing setup ([Setup Guide](../guides/SETUP_GUIDE.md#4-environment-variables)) |
| 27 | The `mongodb` package is used but not declared in `package.json` | Works only because Mongoose installs it |
| 28 | The seed script deletes all users before inserting sample data | Data loss if run on a real database |

## 5. Frontend

| # | Limitation | Why it matters |
|---|---|---|
| 29 | Payment page shows a static image; no payment processing | Fines are settled outside the system; admin marks them paid manually |
| 30 | Profile edit, password change, 2FA and login activity are UI only | Buttons appear to work but nothing is saved |
| 31 | The dashboard shows built-in sample data if the analytics request fails | Admin may see fictional students without warning |
| 32 | Some images use `/src/assets/...` paths with mismatched letter case; the Remix Icon font is not loaded; the landing page uses `class` instead of `className` | Broken images in production builds or on case-sensitive systems, blank icons, React warnings |
| 33 | The browser page title is the Vite default ("Vite + React") | Unprofessional appearance |

## 6. Security (General)

Described at category level only. See [Security Policy](../../SECURITY.md).

| # | Limitation |
|---|---|
| 34 | Server-side authorization is incomplete: several routes intended for admins or for the kiosk do not check authentication (see the "Enforced in code" column in [API Documentation](../api/API_DOCUMENTATION.md)) |
| 35 | Firebase Realtime Database security rules are not in the repository and are **unverified**; the browser apps write without signing in |
| 36 | Tokens are stored in browser storage; there is no rate limiting; CORS allows all origins |
| 37 | The public Git history contains development configuration and sample data, including personal and environment-specific values. These have **not** been removed from history; documentation updates do not change past commits |

## 7. Quality and Process

| # | Limitation |
|---|---|
| 38 | No automated tests or continuous integration ([Testing](../guides/TESTING.md)) |
| 39 | The "test" scripts write to live databases and have no assertions |
| 40 | Several unused files, dependencies and model files remain in the repository ([Module Documentation](../technical/MODULE_DOCUMENTATION.md#5-unused-or-leftover-code)) |
| 41 | Successful end-to-end testing on real hardware has not been independently confirmed |

Planned improvements for these items: [Future Scope](FUTURE_SCOPE.md).
