# Setup Guide

> **Related documents:** [Architecture](../architecture/ARCHITECTURE.md) · [Firmware](../hardware/FIRMWARE.md) · [Troubleshooting](TROUBLESHOOTING.md) · [Testing](TESTING.md)

This guide sets up all five programs on one computer. Every variable name, port and command comes from the source code.

> ⚠️ Smart Sentinel is a prototype with known security limitations. Run it only on a trusted local network. See [Security Policy](../../SECURITY.md).

---

## 1. Prerequisites

| Requirement | Needed for | Notes |
|---|---|---|
| Node.js and npm | All four Node programs | The code uses ES modules and top-level `await`; no version is pinned in the repository |
| MongoDB (local server or a hosted cluster) | Main backend, face server | |
| Firebase project with a **Realtime Database** | All programs | |
| Firebase **service account** key (JSON) | Main backend | Keep it secret; never commit it |
| Firebase e-mail/password user for the device | Firmware | Created in Firebase Authentication |
| Browser with a webcam | Face kiosk | Camera access works on `localhost` |
| Arduino IDE + ESP8266 board package + libraries | Firmware | See [Firmware](../hardware/FIRMWARE.md#1-requirements) |
| Smart-bin hardware | Firmware | See [Hardware](../hardware/HARDWARE_DOCUMENTATION.md) |

## 2. Get the Code

```bash
git clone https://github.com/shashank-tech460/IoT-Based-Food-Wastage-Monitoring-and-Fine-System-in-Hostel-Mess.git
cd IoT-Based-Food-Wastage-Monitoring-and-Fine-System-in-Hostel-Mess
```

## 3. Firebase Setup (general steps)

1. Create a Firebase project and enable the **Realtime Database**.
2. Create a **service account** key (Project settings → Service accounts) for the backend.
3. Enable **E-mail/Password** sign-in and create a user for the device.
4. Copy the project's **web configuration** (API key, database URL, project ID).
5. Put the web configuration in both browser apps:
   - [`edai2/frontend/src/config/firebase.js`](../../edai2/frontend/src/config/firebase.js)
   - [`react-face-auth-master/src/config/firebase.js`](../../react-face-auth-master/src/config/firebase.js)
6. Review the database **security rules** for your project (see [Security Policy](../../SECURITY.md)). The browser apps in this repository write to the database without signing in.

## 4. Environment Variables

### 4.1 Main backend: `edai2/Backend/.env`

A template exists at [`edai2/Backend/.env.example`](../../edai2/Backend/.env.example).

| Variable | Required | Default in code | Purpose |
|---|---|---|---|
| `MONGO_URI` | **Yes** | none (server exits) | MongoDB connection string. Include the database name, e.g. `mongodb://127.0.0.1:27017/smart-sentinel` |
| `MONGO_DB` | Recommended | `smart-sentinel` (GridFS) / `faceauth` (sign-up upload) | Database name for photos and the face-auth copy. **Must match the face server.** Use a name **different** from the database in `MONGO_URI` (see note below) |
| `PORT` | No | `5000` | Backend port. The frontend proxy expects 5000 |
| `JWT_SECRET` | **Yes** | none (login fails) | Secret for signing tokens |
| `JWT_EXPIRES_IN` | No | `1d` | Token lifetime |
| `FIREBASE_SERVICE_ACCOUNT` | **Yes** | none (sync fails) | Entire service-account JSON as one line |
| `FIREBASE_DATABASE_URL` | **Yes** | none in the sync code | Realtime Database URL |
| `FACE_AUTH_URI`, `FACE_AUTH_DB` | No | `MONGO_URI` / `MONGO_DB` | Override where sign-up photos are stored |
| `SYNC_LOGOUT_DELAY_MS` | No | `6000` | Wait before reading device results |
| `SYNC_LOGOUT_MAX_ATTEMPTS` | No | `5` | Polling attempts |
| `SYNC_LOGOUT_POLL_INTERVAL_MS` | No | `1000` | Time between attempts |
| `SEED_PASSWORD` | No | built-in default | Password used by `scripts/seedUsers.js` |

> **Important:** `.env.example` also shows `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` as an alternative. Only the inactive waste processor accepts these. **The login/logout sync requires `FIREBASE_SERVICE_ACCOUNT`.**

> **Database names:** at sign-up the backend writes a small face-auth `users` document into the `MONGO_DB` database (`authController.js` lines 35–51). If `MONGO_DB` is the same database as the one in `MONGO_URI`, these documents land in the **same `users` collection** as real accounts. Using a separate name such as `smart-sentinel-files` keeps them apart while still letting the backend and face server share the photos.

Example (placeholders only):

```env
MONGO_URI=mongodb://127.0.0.1:27017/smart-sentinel
MONGO_DB=smart-sentinel-files
PORT=5000
JWT_SECRET=replace-with-a-long-random-string
FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project-id", ... }
```

### 4.2 Face server: `react-face-auth-master/server/.env`

No template exists in the repository.

| Variable | Default in code | Purpose |
|---|---|---|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/faceauth` | MongoDB connection |
| `MONGO_DB` | `faceauth` | **Must be the same database as the backend's `MONGO_DB`** so the kiosk finds sign-up photos |
| `PORT` | `5174` | The kiosk's Vite proxy expects 5174 |

```env
MONGO_URI=mongodb://127.0.0.1:27017
MONGO_DB=smart-sentinel-files
PORT=5174
```

### 4.3 Firmware

Edit the `#define` values in the sketch. See [Firmware configuration](../hardware/FIRMWARE.md#2-configuration).

## 5. Install and Start

Open **four terminals**. Start MongoDB first.

| Order | Program | Commands | URL |
|---|---|---|---|
| 1 | Main backend | `cd edai2/Backend` → `npm install` → `npm run dev` | http://localhost:5000 |
| 2 | Face server | `cd react-face-auth-master/server` → `npm install` → `npm start` | http://localhost:5174 |
| 3 | Main frontend | `cd edai2/frontend` → `npm install` → `npm run dev` | http://localhost:5175 |
| 4 | Face kiosk | `cd react-face-auth-master` → `npm install` → `npm run dev` | http://localhost:5173 |

```bash
# Terminal 1
cd edai2/Backend
npm install
npm run dev
```

Expected backend log lines include `MongoDB Connected`, `GridFS initialized`, `Server running on port 5000` and `Firebase Admin initialized for waste processing`.

## 6. First-Time Data Setup

| Step | How |
|---|---|
| 1. Create an admin | `cd edai2/Backend` → `npm run create-user` → choose role `admin` |
| 2. Log in as admin | http://localhost:5175/AdminLogin |
| 3. Set the threshold | Admin → Threshold page (stores the value in Firebase) |
| 4. Register students | Admin → Student Registration, with a clear, front-facing photo |
| 5. Open the kiosk | http://localhost:5173 and allow camera access. Wait until the models load |

> ⚠️ Do **not** run `node seedData.js` on a database with real data: it deletes **all users** first.

## 7. Flash the Firmware

Follow [Firmware → Uploading](../hardware/FIRMWARE.md#9-uploading-the-firmware). Power the bin on while it is **empty** so the scale tares correctly.

## 8. First-Run Checklist

| Check | Expected |
|---|---|
| Backend `GET http://localhost:5000/` | Text "Smart Sentinel Backend Running" |
| Face server `GET http://localhost:5174/api/health` | `{"ok":true}` |
| Face server `GET http://localhost:5174/api/users` | Array including the registered students' photos |
| Kiosk home page | "Dispose Waste" button; no "no profile picture" error |
| Hand near the sensor | `/solve` changes in the Firebase console; kiosk opens the camera |
| Recognised face | `/lastDetected/check` becomes `true`; lid moves |
| Log out | `check` becomes `false`; `month/waste` increases in Firebase; MongoDB updates after about 6 s |

## 9. Ports Reference

| Port | Program | Defined in |
|---|---|---|
| 5000 | Main backend | `edai2/Backend/server.js` (`PORT`) |
| 5173 | Face kiosk | Vite default |
| 5174 | Face server | `react-face-auth-master/server/index.js` (`PORT`) |
| 5175 | Main frontend | `edai2/frontend/vite.config.js` (`strictPort`) |

Problems? See [Troubleshooting](TROUBLESHOOTING.md).
