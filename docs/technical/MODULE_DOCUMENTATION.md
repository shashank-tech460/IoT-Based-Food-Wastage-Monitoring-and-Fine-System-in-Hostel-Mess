# Module Documentation

> **Related documents:** [Architecture](../architecture/ARCHITECTURE.md) · [API Documentation](../api/API_DOCUMENTATION.md) · [Features](../overview/FEATURES.md) · [Firmware](../hardware/FIRMWARE.md) · [Face Recognition](FACE_RECOGNITION.md)

This page explains what each folder and file does. Firmware is covered separately in [Firmware](../hardware/FIRMWARE.md).

---

## 1. Main Backend: `edai2/Backend`

Node.js + Express 5, ES modules (`import` / `export`).

### 1.1 Entry point: [`server.js`](../../edai2/Backend/server.js)

| Lines | What it does |
|---|---|
| 16–17 | Loads `.env`; starts the Mongoose connection (not awaited) |
| 20–25 | Opens a second MongoDB connection for GridFS; exits if it fails |
| 30–31 | Enables CORS for all origins and JSON body parsing |
| 36–40 | Creates and serves an `uploads/` folder (not used by current code) |
| 46–50 | Mounts the five routers under `/api/...` |
| 54–65 | Starts listening on `PORT` (default 5000), then initialises Firebase Admin and the waste processor |

### 1.2 Folders

| Folder / file | Responsibility |
|---|---|
| [`config/db.js`](../../edai2/Backend/config/db.js) | Mongoose connection using `MONGO_URI`; exits the process on failure |
| [`config/gridfs.js`](../../edai2/Backend/config/gridfs.js) | GridFS bucket `images`: upload from a memory buffer, download stream by id |
| [`config/faceAuthDb.js`](../../edai2/Backend/config/faceAuthDb.js) | ⚪ Unused helper (never imported) |
| [`middleware/authMiddleware.js`](../../edai2/Backend/middleware/authMiddleware.js) | `protect`: reads `Authorization: Bearer`, verifies the JWT, sets `req.user = { id, role }` |
| [`models/User.js`](../../edai2/Backend/models/User.js) | User schema with `monthlyData` sub-documents ([details](../database/DATABASE_DESIGN.md#11-collection-users)) |
| [`models/Complaint.js`](../../edai2/Backend/models/Complaint.js) | Complaint schema ([details](../database/DATABASE_DESIGN.md#12-collection-complaints)) |
| [`routes/authRoutes.js`](../../edai2/Backend/routes/authRoutes.js) | Auth and student routes; multer memory storage, images only, 5 MB |
| [`routes/complaintRoutes.js`](../../edai2/Backend/routes/complaintRoutes.js) | Complaint routes |
| [`routes/imageRoutes.js`](../../edai2/Backend/routes/imageRoutes.js) | GridFS upload and stream |
| [`routes/syncRoutes.js`](../../edai2/Backend/routes/syncRoutes.js) | `/login` and `/logout` sync |
| [`routes/userAggregates.js`](../../edai2/Backend/routes/userAggregates.js) | Recalculate totals; add/update a month (logic is inside the route file) |
| [`controllers/authController.js`](../../edai2/Backend/controllers/authController.js) | Sign-up, login, profile, students, delete, add waste, mark paid, warning, analytics |
| [`controllers/complaintController.js`](../../edai2/Backend/controllers/complaintController.js) | Create (public/student), list (admin), status update (admin), mine |
| [`controllers/syncController.js`](../../edai2/Backend/controllers/syncController.js) | Validates `studentId` and calls the sync utilities |
| [`utils/generateToken.js`](../../edai2/Backend/utils/generateToken.js) | Signs a JWT with `JWT_SECRET`, expiry `JWT_EXPIRES_IN` or `1d` |
| [`utils/syncLogin.js`](../../edai2/Backend/utils/syncLogin.js) | MongoDB → Firebase at session start ([details](../architecture/DATA_FLOW.md#4-login-sync-mongodb--firebase)) |
| [`utils/syncLogout.js`](../../edai2/Backend/utils/syncLogout.js) | Firebase → MongoDB at session end ([details](../architecture/DATA_FLOW.md#5-logout-sync-firebase--mongodb)) |
| [`services/firebaseWasteProcessor.js`](../../edai2/Backend/services/firebaseWasteProcessor.js) | Firebase listener that calculates fines; **inactive in the normal flow** ([details](WASTE_AND_FINE_LOGIC.md#3-location-2-backend-waste-processor-inactive)) |

### 1.3 Key controller functions

| Function | Summary |
|---|---|
| `signup` | Validates e-mail/password (≥ 8 chars), hashes the password, uploads the photo to GridFS, creates the user, inserts the face-auth copy, returns a JWT |
| `login` | Finds the user by e-mail; compares bcrypt hashes (or, for old plaintext passwords, compares directly and upgrades to a hash); returns a JWT |
| `getProfile` | Returns the logged-in user and an absolute photo URL |
| `getAllStudents` / `getStudentById` | Return students with totals recalculated from `monthlyData` |
| `deleteStudent` | Removes the face-auth copy, the GridFS photo and the user |
| `addWasteData` | Adds waste/fine to a student. 🟡 Monthly update is lost (bug) |
| `markFineAsPaid` | Moves all pending fines into this month's collected fines |
| `sendWarningEmail` | 🟡 Only logs to the console |
| `getMonthlyAnalytics` | Last 6 months: total waste, fines collected, top 5 students |

### 1.4 Scripts

| Script | Command | What it does | Caution |
|---|---|---|---|
| [`scripts/createUserCLI.js`](../../edai2/Backend/scripts/createUserCLI.js) | `npm run create-user` | Asks for name, e-mail, password and role; creates a hashed user | Safe way to create the first admin |
| [`scripts/createAdmin.js`](../../edai2/Backend/scripts/createAdmin.js) | `node scripts/createAdmin.js` | Creates one hard-coded admin | Contains hard-coded account data; do not use as-is |
| [`scripts/seedUsers.js`](../../edai2/Backend/scripts/seedUsers.js) | `node scripts/seedUsers.js` | Adds one sample admin and one sample student | Uses a default password unless `SEED_PASSWORD` is set |
| [`seedData.js`](../../edai2/Backend/seedData.js) | `node seedData.js` | Creates sample students and an admin with monthly data | ⚠️ **Deletes all users first.** Stores sample passwords in plaintext (upgraded on first login) |
| [`scripts/manualSync.js`](../../edai2/Backend/scripts/manualSync.js) | `node scripts/manualSync.js student <id>` | Runs logout sync for one student | Writes to MongoDB and Firebase |
| [`scripts/testSync.js`](../../edai2/Backend/scripts/testSync.js) | `node scripts/testSync.js` | Runs logout sync for the first user and prints results | Not an automated test; writes live data |
| [`scripts/testNewSync.js`](../../edai2/Backend/scripts/testNewSync.js) | `node scripts/testNewSync.js` | Runs login sync then logout sync for the first user | Not an automated test; writes live data |
| [`install-firebase-admin.bat`](../../edai2/Backend/install-firebase-admin.bat) | double-click (Windows) | Runs `npm install firebase-admin` | Not needed after `npm install` |

---

## 2. Main Frontend: `edai2/frontend`

React 19 + Vite 7 + Tailwind CSS 4.

### 2.1 Core files

| File | Responsibility |
|---|---|
| [`vite.config.js`](../../edai2/frontend/vite.config.js) | Port 5175 (strict); proxies `/api` to `http://localhost:5000` |
| [`src/main.jsx`](../../edai2/frontend/src/main.jsx) | Renders `<App />` inside `StrictMode` |
| [`src/App.jsx`](../../edai2/frontend/src/App.jsx) | Defines all routes with `createBrowserRouter` |
| [`src/context/AuthContext.jsx`](../../edai2/frontend/src/context/AuthContext.jsx) | Stores the JWT in `localStorage`, sets the axios `Authorization` header, loads the profile, `login()` and `logout()` |
| [`src/components/ProtectedRoute.jsx`](../../edai2/frontend/src/components/ProtectedRoute.jsx) | Redirects to `/` if there is no token or the role does not match (role checked once the profile is loaded) |
| [`src/config/firebase.js`](../../edai2/frontend/src/config/firebase.js) | Initialises the Firebase app, database and auth |
| [`src/services/firebaseService.js`](../../edai2/frontend/src/services/firebaseService.js) | `getThreshold` / `setThreshold` are used; four other functions are ⚪ unused |

### 2.2 Routes and pages

| Path | Page | Access (client-side) | Data source |
|---|---|---|---|
| `/` | `LandingPage.jsx` | Public | `POST /api/complaints/public` |
| `/AdminLogin`, `/StudentLogin` | Login pages | Public | `POST /api/auth/login` |
| `/resources/*` (6 pages) | `pages/Resources/*.jsx` | Public | Static text |
| `/Admin`, `/Admin/Dashboard` | `Admin/Dashboard.jsx` | Admin | `GET /api/auth/analytics/monthly` (mock fallback on error) |
| `/Admin/StudentRegistration` | `Admin/StudentRegistration.jsx` | Admin | `POST /api/auth/signup` |
| `/Admin/StudentManagement` | `Admin/StudentManagement.jsx` | Admin | students, markPaid, sendWarning, delete |
| `/Admin/Student/:id` | `Admin/StudentProfile.jsx` | Admin | student by id, markPaid, sendWarning |
| `/Admin/StudentDoubts` | `Admin/ComplaintsDoubts.jsx` | Admin | complaints list and status |
| `/Admin/Threshold` | `Admin/Threshold.jsx` | Admin | Firebase `/Threshold` |
| `/Student`, `/Student/Profile` | `Student/Profile.jsx` | Student | profile from AuthContext; edit/password/2FA are 🖥️ UI only |
| `/Student/Waste` (+ `/payment`) | `Student/Waste.jsx`, `Payment.jsx` | Student | `monthlyData` from profile; payment shows a static image |
| `/Student/Feedback` | `Student/Feedback.jsx` | Student | `POST /api/complaints` |
| `*` | `PageNotfound/Error.jsx` | Public | — |

### 2.3 Calculations done in the browser

| Page | Calculation |
|---|---|
| Dashboard | Chart scaling; maps analytics to line chart (fines collected) and bar chart (waste) |
| Student Management | Status from score: `< 50` → Excellent, `< 75` → Good, otherwise Warning; CSV export |
| Student Waste | This month's entry, last 6 months, average monthly waste, `paid = totalFine − pendingFine` |

### 2.4 Known frontend issues

See [Known Limitations](../project/KNOWN_LIMITATIONS.md#5-frontend): image paths that only work in development, missing icon font, `class` instead of `className` on the landing page, mock dashboard fallback, and UI-only profile features.

---

## 3. Face Kiosk: `react-face-auth-master`

React 18 + Vite 4 + Tailwind CSS 3 + face-api.js. Based on the MIT-licensed open-source project [BilalGumus/react-face-auth](https://github.com/BilalGumus/react-face-auth) (license preserved in [`LICENSE`](../../react-face-auth-master/LICENSE)). This project added the face server, the Firebase integration and the backend sync calls.

| File | Responsibility |
|---|---|
| [`vite.config.js`](../../react-face-auth-master/vite.config.js) | Proxies `/api` to the face server on `localhost:5174` |
| [`src/router.jsx`](../../react-face-auth-master/src/router.jsx) | Routes `/`, `/login`, `/protected`; anything else → `/` |
| [`src/config/firebase.js`](../../react-face-auth-master/src/config/firebase.js) | Firebase app and database |
| [`src/pages/Layout.jsx`](../../react-face-auth-master/src/pages/Layout.jsx) | Watches `/solve`: `true` → `/login`; `false` → clear session, call logout sync, go home. Redirects based on the stored match |
| [`src/pages/Home.jsx`](../../react-face-auth-master/src/pages/Home.jsx) | Start screen; sets `check = false` |
| [`src/pages/Login.jsx`](../../react-face-auth-master/src/pages/Login.jsx) | Loads models, builds the face gallery, scans the camera, matches, writes Firebase, calls sync |
| [`src/pages/Protected.jsx`](../../react-face-auth-master/src/pages/Protected.jsx) | Shows the recognised student; sets `check = true`; Log Out → logout sync; leaving sets `check = false` |
| [`src/pages/UserSelect.jsx`](../../react-face-auth-master/src/pages/UserSelect.jsx), [`src/components/User.jsx`](../../react-face-auth-master/src/components/User.jsx) | ⚪ Upstream demo page, not routed |
| [`public/models/`](../../react-face-auth-master/public/models/) | face-api.js model weights (3 of 8 used) |

Details: [Face Recognition](FACE_RECOGNITION.md).

---

## 4. Face Server: `react-face-auth-master/server`

Single file [`index.js`](../../react-face-auth-master/server/index.js), CommonJS, Express 5.

| Lines | What it does |
|---|---|
| 11–24 | Connects to MongoDB (`MONGO_URI`, `MONGO_DB` default `faceauth`) and opens GridFS bucket `images` |
| 27 | multer memory storage (no size or type limit) |
| 30 | `GET /api/health` |
| 33–64 | `POST /api/users`: upload a photo with `fullName` and `userId` metadata |
| 67–80 | `GET /api/users`: list all photos with metadata |
| 83–95 | `GET /api/images/:id`: stream a photo |
| 97–106 | Listen on `PORT` (default 5174) after connecting |

---

## 5. Unused or Leftover Code

| Item | Location |
|---|---|
| `connectFaceAuthDb`, `getFaceAuthDb` | `edai2/Backend/config/faceAuthDb.js` |
| `stopWasteProcessor` | `services/firebaseWasteProcessor.js` |
| `/uploads` static folder and 7 committed images | `server.js`, `edai2/Backend/uploads/` |
| `updateCurrentStudent`, `subscribeToWasteWeight`, `getStudentWasteData`, `updateStudentWasteData` | `edai2/frontend/src/services/firebaseService.js` |
| `UserSelect` page and `User` component | `react-face-auth-master/src/` |
| `GET /api/complaints/mine`, `POST /api/images`, `POST /api/users/:id/monthly`, `POST /api/auth/waste/add` | Backend routes with no UI caller |
