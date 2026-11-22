# Features

> **Related documents:** [Project Overview](PROJECT_OVERVIEW.md) · [Module Documentation](../technical/MODULE_DOCUMENTATION.md) · [API Documentation](../api/API_DOCUMENTATION.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md)

This page lists every feature found in the source code, with an honest status.

## Status Labels

| Label | Meaning |
|---|---|
| ✅ **Implemented** | Code exists and is connected to a working path |
| 🟡 **Partial** | Code exists but is incomplete, has a known bug, or depends on special configuration |
| 🖥️ **UI only** | A screen or button exists, but there is no backend behaviour behind it |
| ❌ **Not implemented** | Mentioned in UI text or old documentation, but no code does it |
| ⚪ **Unused** | Code exists but nothing calls it |

---

## 1. Smart Bin (Firmware)

Source: [`Sem5_Edai2/Sem5_Edai2.ino`](../../Sem5_Edai2/Sem5_Edai2.ino)

| Feature | Status | Details |
|---|---|---|
| Wi-Fi connection | ✅ | Connects at start-up and waits until connected (lines 58–64) |
| Firebase connection | ✅ | Uses the FirebaseESP8266 library with e-mail/password sign-in (lines 67–73) |
| Hand detection with ultrasonic sensor | 🟡 | Distance below 10 cm toggles the Firebase flag `/solve` (lines 165–182). No debounce; a missing echo reads as 0 cm |
| Automatic lid (servo) | ✅ | Follows Firebase `/lastDetected/check`: `true` → 0°, `false` → 180° (lines 185–208) |
| Weight measurement | ✅ | Weighs before and after; waste = difference (lines 199–214) |
| Per-disposal fine calculation | 🟡 | `(waste − threshold) × 10` added to pending fines (lines 237–248). Two read checks have a stray semicolon (lines 223, 228) |
| Status LEDs | ✅ | Green = authenticated/lid open, Orange = `/solve` turned true, Red = `/solve` turned false |
| Wi-Fi/Firebase reconnection and error handling | ❌ | No retry, reconnect or offline buffering |

Details: [Hardware](../hardware/HARDWARE_DOCUMENTATION.md) · [Firmware](../hardware/FIRMWARE.md)

## 2. Face Kiosk

Source: [`react-face-auth-master/src/`](../../react-face-auth-master/src/)

| Feature | Status | Details |
|---|---|---|
| Automatic start when a hand is detected | ✅ | Listens to Firebase `/solve` (`Layout.jsx`, `Login.jsx`) |
| Face detection and recognition | ✅ | face-api.js: SSD MobileNet v1, 68-point landmarks, face recognition net |
| Build face gallery from registered photos | ✅ | Downloads every stored photo from the face server at load time |
| Open lid after recognition | ✅ | Sets `/lastDetected/check = true` on the protected page |
| Login/logout synchronisation with backend | ✅ | Calls `/api/sync/login` and `/api/sync/logout` |
| Single trigger per recognition | 🟡 | The scan loop keeps running during the 3-second countdown, so sync requests are repeated |
| Liveness / anti-spoofing | ❌ | Not implemented |
| "Select a dummy user" page | ⚪ | `UserSelect.jsx` is left over from the upstream template and is not in the router |

Details: [Face Recognition](../technical/FACE_RECOGNITION.md)

## 3. Admin Portal (Main Frontend)

Source: [`edai2/frontend/src/pages/Admin/`](../../edai2/frontend/src/pages/Admin/)

| Feature | Status | Details |
|---|---|---|
| Admin login | ✅ | E-mail and password; JWT stored in the browser |
| Dashboard: 6-month waste and fines charts, top 5 students | 🟡 | Real data from the analytics API. **If the API fails, sample data with fictional names is shown silently** (`Dashboard.jsx`) |
| Register a student with photo | ✅ | Photo is required and is used for face recognition |
| Student list, search, status filter | ✅ | Status label is derived from `score` (see the score row below) |
| Export student list to CSV | ✅ | Client-side download |
| Student profile page | ✅ | Monthly data, totals |
| Mark fines as paid | ✅ | Moves all pending fines into the current month's collected fines |
| Send warning e-mail | 🟡 | Button works, but the backend **only logs** the warning; no e-mail is sent |
| Delete student | ✅ | Removes the student and the stored photo |
| Set global threshold | ✅ | Writes directly to Firebase `/Threshold/value` from the browser |
| Complaints and doubts management | ✅ | Filter, search and change status (pending, in progress, resolved) |
| Real-time dashboard updates | ❌ | Data is fetched once when the page loads |

## 4. Student Portal (Main Frontend)

Source: [`edai2/frontend/src/pages/Student/`](../../edai2/frontend/src/pages/Student/)

| Feature | Status | Details |
|---|---|---|
| Student login | ✅ | E-mail and password (**not** face recognition) |
| Profile view | ✅ | Data from `/api/auth/profile` |
| Edit profile, change password, enable 2FA | 🖥️ | Pop-ups exist but only change local screen state |
| Login activity list | 🖥️ | Hard-coded example rows |
| Waste page: this month, total, pending/paid fines, 6-month chart | ✅ | Calculated from `monthlyData`; values are labelled "kg" (see [unit inconsistency](../technical/WASTE_AND_FINE_LOGIC.md#7-units-unverified)) |
| Pay fine | 🖥️ | Opens an overlay with a static image; no payment processing |
| Submit feedback (optionally anonymous) | ✅ | Saved as a complaint |
| View own past complaints | ⚪ | API exists (`/api/complaints/mine`) but no page uses it |

## 5. Public Pages (Main Frontend)

| Feature | Status | Details |
|---|---|---|
| Landing page | ✅ | Project introduction and navigation |
| Public contact/feedback form | ✅ | Saved as a complaint with `source: "public"` |
| Six resource/guide pages | ✅ | Static information only. Some text describes rules that are **not** implemented (for example a "2+ grams" margin and per-room thresholds) |

## 6. Main Backend

Source: [`edai2/Backend/`](../../edai2/Backend/)

| Feature | Status | Details |
|---|---|---|
| User sign-up with photo upload to GridFS | ✅ | See [API](../api/API_DOCUMENTATION.md) |
| Login with bcrypt password check and JWT | ✅ | Also accepts old plaintext passwords and upgrades them (see [Security](../../SECURITY.md)) |
| Role-based access control | 🟡 | Only the complaint list and complaint status routes check the admin role |
| Student analytics (6 months) | ✅ | `getMonthlyAnalytics` |
| Mark fines paid | ✅ | `markFineAsPaid` |
| Login sync (MongoDB → Firebase) | ✅ | `utils/syncLogin.js` |
| Logout sync (Firebase → MongoDB) | ✅ | `utils/syncLogout.js`, waits about 6 seconds for the device |
| Firebase waste processor | ⚪ | Listens to a Firebase path that the firmware never writes, so it never runs in the normal flow |
| Admin "add waste" endpoint | 🟡 | Monthly values are not saved because of a bug; no UI calls it |
| Score calculation | ❌ | No code calculates a score from behaviour; stored values are only averaged |
| E-mail sending | ❌ | Not implemented |

## 7. Feature Summary

| Status | Count |
|---|---|
| ✅ Implemented | 32 |
| 🟡 Partial | 7 |
| 🖥️ UI only | 3 |
| ❌ Not implemented | 5 |
| ⚪ Unused | 3 |

> The counts above are taken from the tables on this page.

See [Known Limitations](../project/KNOWN_LIMITATIONS.md) for the impact of each partial feature and [Future Scope](../project/FUTURE_SCOPE.md) for planned improvements.
