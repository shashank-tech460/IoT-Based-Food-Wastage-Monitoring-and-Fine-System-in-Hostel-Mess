# Troubleshooting

> **Related documents:** [Setup Guide](SETUP_GUIDE.md) · [Firmware](../hardware/FIRMWARE.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md)

Every entry below is based on actual code behaviour.

---

## 1. Backend and Databases

| Symptom | Likely cause | Fix |
|---|---|---|
| Backend exits right after start with `❌ Error: ...` | `MONGO_URI` missing or MongoDB not running (`config/db.js` exits on failure) | Start MongoDB; set `MONGO_URI` in `edai2/Backend/.env`. Note: the variable is `MONGO_URI`, **not** `MONGODB_URI` |
| `Failed to initialize GridFS` and exit | Second MongoDB connection failed | Same as above |
| Login returns 500 | `JWT_SECRET` not set | Add `JWT_SECRET` to `.env` and restart |
| Sync returns `"Missing Firebase credentials"` | `FIREBASE_SERVICE_ACCOUNT` not set (separate `FIREBASE_*` fields are not enough for sync) | Put the whole service-account JSON in `FIREBASE_SERVICE_ACCOUNT` |
| Sync returns `"Invalid Firebase JSON"` | The JSON value is broken (line breaks or quotes) | Store it on one line; keep the private key's `\n` escapes |
| `⚠️ Waste processor failed to start` in log | Firebase Admin initialisation failed | Check the Firebase variables. The processor is not needed for the normal flow, but sync uses the same credentials |
| Users created but they seem to disappear | `MONGO_URI` has no database name, so data went to the default `test` database | Add the database name to the URI |
| Logout sync is slow | Designed to wait about 6 s, then poll up to 5 times | Expected; tune `SYNC_LOGOUT_*` variables |
| Logout sync error `"lastDetected.month is missing..."` | `/lastDetected/month` absent in Firebase | Make sure login sync ran (face recognised) before logout |

## 2. Hardware and Firmware

| Symptom | Likely cause | Fix |
|---|---|---|
| Serial monitor shows only "Connecting to WiFi....." | Wrong Wi-Fi details or network out of range; the sketch waits forever | Check the `#define` values; move closer to the router |
| "Firebase Connected!" never printed | Printed only if Firebase is ready immediately after `begin()` | Not necessarily an error; check whether paths update in the Firebase console |
| Nothing changes in Firebase | Wrong API key, database URL or device user; or database rules block the device | Check credentials and the device user in Firebase Authentication |
| `/solve` toggles by itself | No echo → `pulseIn` returns 0 → read as 0 cm (< 10 cm) | Make sure the sensor faces open space and is wired correctly. Code fix: add a `pulseIn` timeout and ignore 0 |
| `/solve` keeps flipping while a hand is held near | No debounce in the firmware | Remove the hand quickly; code fix listed in [Future Scope](../project/FUTURE_SCOPE.md) |
| Weights are wrong or drift | Calibration factor fixed at `-236`; tare only at power-on | Restart with an empty bin; re-calibrate with a known weight |
| Negative or strange readings | Load-cell wiring or calibration sign | The firmware uses absolute values, which can hide this; check the raw serial readings |
| Lid does not move | Servo power or wiring; or `/lastDetected/check` did not change | Watch `check` in Firebase; the firmware only reacts when the value **changes** |
| Board does not boot with LEDs connected | D3, D4 and D8 are boot-mode pins on the ESP8266 | Check LED wiring on those pins |

## 3. Face Kiosk and Face Server

| Symptom | Likely cause | Fix |
|---|---|---|
| "Upps! There is no profile picture associated with this account." | The kiosk found no usable photos: face server not running, photo list empty, or no face detected in any photo | Start the face server; check `http://localhost:5174/api/users` |
| Photo list empty although students are registered | Backend and face server use **different MongoDB databases** | Point both at the same MongoDB server and set the same `MONGO_DB` for both, see [Setup Guide](SETUP_GUIDE.md#4-environment-variables) |
| A registered student is never recognised | Their photo had no detectable face (skipped silently), or poor lighting | Re-register with a clear, front-facing, well-lit photo |
| "Upps! We did not recognize your face." | Distance above the 0.6 threshold | Improve lighting; face the camera; re-register the photo |
| Camera does not start | Camera permission denied, or `/solve` is not `true`, or models still loading | Allow the camera; wait for "To Throw Waste Click on Throw Waste"; click **Throw Waste** to start manually |
| Sync calls fail from the kiosk | Kiosk uses hard-coded `http://localhost:5000` | Run the kiosk on the same computer as the backend |
| Many repeated sync requests in the backend log | Scan loop keeps running during the 3-s countdown | Known limitation; harmless but noisy |
| Kiosk jumps back to the home page | `/solve` became `false` (second hand wave), which logs the session out | Expected behaviour of `Layout.jsx` |

## 4. Main Frontend

| Symptom | Likely cause | Fix |
|---|---|---|
| `Port 5175 is in use` and Vite stops | `strictPort: true` in `vite.config.js` | Close the other process using port 5175 |
| API calls fail with 404/500 in the browser | Backend not running on port 5000 (Vite proxy target) | Start the backend first |
| Dashboard shows students you never registered | Analytics request failed and the page fell back to built-in **sample data** | Check the backend and its log; reload |
| All students show status "Warning" | Score is never calculated; the default value is treated as "Warning" | Known limitation |
| Waste shown in "kg" but threshold in "grams" | Unit labels are inconsistent in the UI | Known limitation; see [Units](../technical/WASTE_AND_FINE_LOGIC.md#7-units-unverified) |
| Some icons are blank | Remix Icon classes are used but the icon font is not loaded | Known limitation |
| Images missing after `npm run build` | Images referenced as `/src/assets/...` only work in the development server | Known limitation |
| Logged out unexpectedly | JWT expired (default 1 day) or invalid | Log in again |
