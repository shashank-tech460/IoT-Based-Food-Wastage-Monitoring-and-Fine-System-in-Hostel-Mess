# Testing

> **Related documents:** [Setup Guide](SETUP_GUIDE.md) · [Troubleshooting](TROUBLESHOOTING.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md) · [Future Scope](../project/FUTURE_SCOPE.md)

---

## 1. Current Status

**The repository contains no automated tests.** There is no test framework, no unit test, no API test and no continuous integration.

| Program | `test` script | Test files |
|---|---|---|
| Main backend | none | none |
| Main frontend | none (`lint` exists) | none |
| Face kiosk | none (`lint` exists) | none |
| Face server | `echo "No tests"` | none |
| Firmware | — | none |

## 2. Existing Scripts That Are Not Tests

The backend has scripts with "test" in their name. They are **manual tools** that use real databases.

| Script | What it really does | Assertions? | Writes live data? |
|---|---|---|---|
| [`scripts/testSync.js`](../../edai2/Backend/scripts/testSync.js) | Prints up to 5 users and runs logout sync for the first one | No (always exits 0) | **Yes**: MongoDB and Firebase |
| [`scripts/testNewSync.js`](../../edai2/Backend/scripts/testNewSync.js) | Runs login sync and then logout sync for the first user | No | **Yes** |
| [`scripts/manualSync.js`](../../edai2/Backend/scripts/manualSync.js) | Runs logout sync for a chosen student | No | **Yes** |

> ⚠️ Run these only against a development database and a development Firebase project.

## 3. Validation Performed During Documentation

| Check | Result | Date |
|---|---|---|
| `node --check` (syntax check) on every main-backend `.js` file and the face server | Passed (syntax only, no execution) | 2026-11-22 |
| `npm run lint` / `npm run build` (both frontends) | **Not run**: dependencies were not installed | — |
| Running any server, database or hardware | **Not run** | — |

No other test results are claimed.

## 4. Manual Test Checklist

Use this list to check the system by hand. Record your own results; none are pre-filled.

### 4.1 Without hardware

| # | Test | Steps | Expected result |
|---|---|---|---|
| M1 | Backend health | Open `http://localhost:5000/` | "Smart Sentinel Backend Running" |
| M2 | Admin login | Log in at `/AdminLogin` with an admin account | Redirect to `/Admin` |
| M3 | Wrong role | Log in at `/AdminLogin` with a student account | "You are not authorized as Admin" |
| M4 | Student registration | Register a student with a photo | Success message; student appears in Student Management |
| M5 | Photo storage | Open `http://localhost:5174/api/users` | New photo listed with `metadata.userId` = student ID |
| M6 | Threshold | Save a threshold | Firebase `/Threshold/value` updated |
| M7 | Complaints | Submit feedback as a student and via the landing page; change status as admin | Both appear; status changes persist |
| M8 | Mark paid | Set pending fines (e.g. via a session) and click Mark as Paid | Pending becomes 0; paid amount increases |
| M9 | Face recognition | Set `/solve` to `true` manually in the Firebase console; face the camera | Recognised; `/lastDetected/id` = student ID; `check` becomes `true` |
| M10 | Unknown face | Use a person who is not registered | "We did not recognize your face" |
| M11 | Logout sync | On `/protected`, simulate the device by editing `/lastDetected/month/waste` in Firebase, then click Log Out | MongoDB month waste updated after about 6 s |

### 4.2 With hardware

| # | Test | Expected result |
|---|---|---|
| H1 | Power on with empty bin | Serial log shows Wi-Fi connected and HX711 readings |
| H2 | Known weight on the scale | Reading matches the known weight (confirms calibration and **unit**) |
| H3 | Hand closer than 10 cm | `/solve` toggles once; orange or red LED |
| H4 | No object in front of the sensor | `/solve` should **not** toggle (checks the 0 cm issue) |
| H5 | Recognised student | Green LED; servo moves; `/First` written |
| H6 | Log out after throwing waste | Servo moves back; `/Second` written; month waste increases |
| H7 | Waste above threshold | `finesPending` increases by `(waste − threshold) × 10` |
| H8 | Waste below threshold | Waste increases; no fine |

## 5. Recommended Automated Tests (future)

These are **recommendations**, not existing tests.

| Area | Suggested test | Tooling idea |
|---|---|---|
| Backend utilities | `normalizeMonthFromLastDetected`, totals recalculation | Node test runner or Jest |
| Backend API | Sign-up, login, profile, complaints, mark paid | Supertest + in-memory MongoDB |
| Authorization | Admin routes reject missing or non-admin tokens (after the security fixes) | Supertest |
| Sync | Login/logout sync with a mocked Firebase Admin | Jest mocks |
| Frontend | Protected routes, Waste page calculations | Vitest + React Testing Library |
| Firmware | Waste/fine calculation extracted into a pure function | Unit test on PC (PlatformIO native) |

See [Future Scope](../project/FUTURE_SCOPE.md).
