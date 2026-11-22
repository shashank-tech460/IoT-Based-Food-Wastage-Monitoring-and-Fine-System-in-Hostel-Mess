# Data Flow

> **Related documents:** [Architecture](ARCHITECTURE.md) · [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md) · [Firmware](../hardware/FIRMWARE.md) · [Face Recognition](../technical/FACE_RECOGNITION.md) · [Database Design](../database/DATABASE_DESIGN.md)

This page follows the data from the physical sensor all the way to the web portal. Every step is taken from the source code.

---

## 1. Student Registration (one-time)

| Step | What happens | Source |
|---|---|---|
| 1 | Admin fills the registration form, including a photo | `edai2/frontend/src/pages/Admin/StudentRegistration.jsx` |
| 2 | Browser sends `multipart/form-data` to `POST /api/auth/signup` | same, line 48 |
| 3 | Backend hashes the password with bcrypt (10 rounds) | `authController.js` line 70 |
| 4 | Photo is stored in MongoDB GridFS bucket `images` with metadata `{ fullName, userId: studentId }` | `authController.js` lines 12–33, 75–84 |
| 5 | A `User` document is created with the photo's GridFS id | `authController.js` lines 87–96 |
| 6 | A small copy is inserted into the face-auth `users` collection (never read later) | `authController.js` lines 35–51, 99–104 |

The face kiosk later finds this photo through the face server because both read the same GridFS bucket, **as long as both servers point to the same MongoDB database** (see [Setup Guide](../guides/SETUP_GUIDE.md#4-environment-variables)).

## 2. Setting the Threshold

| Step | What happens | Source |
|---|---|---|
| 1 | Admin enters a number on the Threshold page | `pages/Admin/Threshold.jsx` |
| 2 | Browser writes `/Threshold` = `{ value, updatedAt }` and `/Threshold/value` directly to Firebase | `services/firebaseService.js` lines 6–21 |
| 3 | The firmware reads `/Threshold/value` after each disposal | `Sem5_Edai2.ino` line 228 |

---

## 3. A Complete Disposal Session

![End-to-end sequence](../diagrams/png/10-end-to-end-sequence.png)

*Figure 1: End-to-end session sequence. Source: [`10-end-to-end-sequence.svg`](../diagrams/source/10-end-to-end-sequence.svg). Presentation slides: [part 1](../diagrams/presentation/10a-sequence-identification-16x9.png) · [part 2](../diagrams/presentation/10b-sequence-measurement-sync-16x9.png)*

### 3.1 In simple words

1. The student waves a hand near the bin.
2. The kiosk camera turns on and recognises the face.
3. The lid opens and the bin weighs itself.
4. The student throws the food and logs out.
5. The lid closes and the bin weighs itself again.
6. The difference is the waste; a fine is added if it is above the threshold.
7. The backend copies the new numbers into MongoDB.

### 3.2 Step by step

| # | Actor | Action | Firebase / API | Source |
|---|---|---|---|---|
| 1 | Student | Brings a hand closer than 10 cm to the ultrasonic sensor | — | `Sem5_Edai2.ino` line 165 |
| 2 | Firmware | Reads `/solve`, inverts it (false → true) and writes it back; orange LED on | `/solve` | lines 166–175 |
| 3 | Face kiosk | `Layout` sees `solve = true` and opens `/login`; `Login` starts the webcam when models are loaded | listens `/solve` | `Layout.jsx` lines 22–40, `Login.jsx` lines 72–94 |
| 4 | Face kiosk | Has already downloaded every registered photo and computed a face descriptor for each | `GET /api/users` (face server) | `Login.jsx` lines 303–342 |
| 5 | Face kiosk | Detects the live face and finds the closest match | — | `Login.jsx` lines 142–170 |
| 6 | Face kiosk | Writes `/lastDetected = { id, fullName, picture, detectedAt, check: false }`, updates `/students/{id}` and `/lastDetected/month` | `/lastDetected`, `/students/{id}` | `Login.jsx` lines 177–248 |
| 7 | Face kiosk → Backend | `POST /api/sync/login { studentId }` → backend copies MongoDB values into `/lastDetected` (without touching `check`) | `/lastDetected` | `Login.jsx` line 254, `syncLogin.js` lines 106–139 |
| 8 | Face kiosk → Backend | Looks up the MongoDB id and calls `POST /api/users/:id/aggregate` | — | `Login.jsx` lines 266–284 |
| 9 | Face kiosk | Shows a 3-second countdown, saves the match in `localStorage`, opens `/protected` and sets `check = true` | `/lastDetected/check` | `Login.jsx` lines 102–126, `Protected.jsx` line 26 |
| 10 | Firmware | Sees `check` change to `true`: green LED, servo to 0°, waits 2 s, reads **initial weight**, writes `/First` | `/First` | `Sem5_Edai2.ino` lines 185–203 |
| 11 | Student | Throws the food, then presses **Log Out** (or waves again, which turns `/solve` false) | — | `Protected.jsx` lines 76–106, `Layout.jsx` lines 41–55 |
| 12 | Face kiosk | Leaving `/protected` and loading the home page set `check = false`; calls `POST /api/sync/logout` | `/lastDetected/check` | `Protected.jsx` lines 32–47, `Home.jsx` lines 8–13 |
| 13 | Firmware | Sees `check` change to `false`: servo to 180°, waits 2 s, reads **final weight**, writes `/Second`, computes waste, updates month waste and pending fines | `/Second`, `/lastDetected/month/*` | lines 205–248 |
| 14 | Backend | Logout sync waits about 6 s, polls `/lastDetected` up to 5 times, copies `month` into MongoDB, recalculates totals and rewrites `/lastDetected` | `/lastDetected` | `syncLogout.js` lines 112–233 |
| 15 | Web portal | Admin and student pages read the updated MongoDB data through the REST API | `/api/auth/*` | `Dashboard.jsx`, `Waste.jsx` |

### 3.3 Weight measurement detail

![Weight measurement workflow](../diagrams/png/04-weight-measurement-workflow.png)

*Figure 2: Weight measurement workflow. Source: [`04-weight-measurement-workflow.svg`](../diagrams/source/04-weight-measurement-workflow.svg)*

---

## 4. Login Sync (MongoDB → Firebase)

Source: [`edai2/Backend/utils/syncLogin.js`](../../edai2/Backend/utils/syncLogin.js)

| Step | Action |
|---|---|
| 1 | Find the user by `studentId` |
| 2 | Find this month's entry in `monthlyData`; create it from root values if missing |
| 3 | Make sure `totalFines = finesCollected + finesPending` for this month |
| 4 | Write name, id, picture URL, root totals and the `month` object to `/lastDetected` using `update()` (so `check` is not touched) |

Purpose: the device adds new waste and fines **on top of** the student's current monthly values, so Firebase must hold those values first.

## 5. Logout Sync (Firebase → MongoDB)

Source: [`edai2/Backend/utils/syncLogout.js`](../../edai2/Backend/utils/syncLogout.js)

| Step | Action | Default |
|---|---|---|
| 1 | Remember this month's MongoDB values (waste, pending, total) | — |
| 2 | Wait so the device can close the lid and weigh | `SYNC_LOGOUT_DELAY_MS` = 6000 ms |
| 3 | Read `/lastDetected/month` repeatedly until waste or fines differ from step 1 | `SYNC_LOGOUT_MAX_ATTEMPTS` = 5, every `SYNC_LOGOUT_POLL_INTERVAL_MS` = 1000 ms |
| 4 | Replace this month's entry in MongoDB with the Firebase values | — |
| 5 | Recalculate root totals (`waste`, `totalFine`, `pendingFine`, average `score`) from all months | — |
| 6 | Overwrite `/lastDetected` with the final values and `check: false` | — |

> **Limitation:** if the device is slower than the wait plus polling (about 11 s), the last read is used anyway. Two quick sessions can overwrite each other. See [Known Limitations](../project/KNOWN_LIMITATIONS.md).

---

## 6. Fine Generation

![Identification and fine generation](../diagrams/png/09-fine-generation.png)

*Figure 3: Student identification and fine generation. Source: [`09-fine-generation.svg`](../diagrams/source/09-fine-generation.svg)*

The fine formula, and the two other places where a different formula exists, are explained in [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md).

## 7. Paying a Fine

| Step | What happens | Source |
|---|---|---|
| 1 | Student pays outside the system (the Payment page only shows an image) | `pages/Student/Payment.jsx` |
| 2 | Admin clicks **Mark as Paid** | `StudentManagement.jsx`, `StudentProfile.jsx` |
| 3 | `PUT /api/auth/students/:studentId/markPaid` moves all pending fines (all months) into this month's `finesCollected` and sets every month's `finesPending` to 0 | `authController.js` lines 395–474 |

## 8. Complaints and Feedback

| Source | Route | Saved as |
|---|---|---|
| Landing page contact form | `POST /api/complaints/public` | `source: "public"`, with optional name and e-mail |
| Student feedback page | `POST /api/complaints` (JWT) | `source: "student"`, linked to the student unless anonymous |
| Admin complaints page | `GET /api/complaints`, `PATCH /api/complaints/:id/status` | Status: pending → in progress → resolved |
