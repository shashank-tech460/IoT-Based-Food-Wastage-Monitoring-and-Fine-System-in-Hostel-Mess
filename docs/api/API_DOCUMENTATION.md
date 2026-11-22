# API Documentation

> **Related documents:** [Database Design](../database/DATABASE_DESIGN.md) · [Module Documentation](../technical/MODULE_DOCUMENTATION.md) · [Security Policy](../../SECURITY.md) · [REST API Design (learning)](../learning/08_REST_API_DESIGN.md)

This page documents every HTTP route that exists in the source code. The old README listed several routes that do not exist; they are noted in [section 6](#6-routes-listed-in-the-old-readme-that-do-not-exist).

---

## 1. Basics

| Server | Base URL (local) | Route files |
|---|---|---|
| Main backend | `http://localhost:5000` | [`edai2/Backend/routes/`](../../edai2/Backend/routes/) |
| Face server | `http://localhost:5174` | [`react-face-auth-master/server/index.js`](../../react-face-auth-master/server/index.js) |

The main frontend calls `/api/...` and Vite forwards the request to port 5000. The face kiosk calls `/api/...` (forwarded to port 5174) for photos, and `http://localhost:5000/api/...` directly for sync.

### 1.1 Authentication

- Log in with `POST /api/auth/login` to receive a **JWT**.
- Send it on protected routes as a header:

```http
Authorization: Bearer <token>
```

- The token contains `{ id, role }` and expires after `JWT_EXPIRES_IN` (default `1d`).
- The `protect` middleware ([`middleware/authMiddleware.js`](../../edai2/Backend/middleware/authMiddleware.js)) only checks that the token is valid. Role checks exist only inside the two admin complaint handlers.

### 1.2 How to read the access columns

| Column | Meaning |
|---|---|
| **Intended access** | Who the route is meant for, judged from the UI that calls it |
| **Enforced in code** | What the current source actually checks |

> ⚠️ **Current prototype status:** many routes intended for admins **do not enforce authentication** in the current code. This is a known security limitation and is listed in [Security Policy](../../SECURITY.md) and [Known Limitations](../project/KNOWN_LIMITATIONS.md#6-security-general). Do not expose this backend to an untrusted network.

### 1.3 Error format

Most errors return JSON with a `message` field (for example `{ "message": "Student not found" }`). Some 500 responses also include `error` with the internal error text. Image routes return `{ "error": "..." }`.

---

## 2. Authentication and Students: `/api/auth`

Route file: [`routes/authRoutes.js`](../../edai2/Backend/routes/authRoutes.js) · Controller: [`controllers/authController.js`](../../edai2/Backend/controllers/authController.js)

### 2.1 Summary

| Method | Path | Intended access | Enforced in code | Used by |
|---|---|---|---|---|
| POST | `/api/auth/signup` | Admin (registration page) | **None** | Admin → Student Registration |
| POST | `/api/auth/login` | Public | None (by design) | Admin and student login pages |
| GET | `/api/auth/profile` | Logged-in user | JWT | AuthContext |
| GET | `/api/auth/students` | Admin | **None** | Student Management |
| GET | `/api/auth/students/:studentId` | Admin | **None** | Student Profile, face kiosk |
| DELETE | `/api/auth/students/:studentId` | Admin | **None** | Student Management |
| GET | `/api/auth/analytics/monthly` | Admin | **None** | Dashboard |
| POST | `/api/auth/waste/add` | Admin | **None** | Not called by any UI |
| PUT | `/api/auth/students/:studentId/markPaid` | Admin | **None** | Student Management, Student Profile |
| POST | `/api/auth/students/:studentId/sendWarning` | Admin | **None** | Student Management, Student Profile |

### 2.2 `POST /api/auth/signup`

Creates a user and stores the photo in GridFS.

**Request:** `multipart/form-data`

| Field | Required | Notes |
|---|---|---|
| `email` | yes | Must not already exist |
| `password` | yes | At least 8 characters |
| `name`, `studentId`, `college`, `roomNumber` | no (UI requires them) | |
| `role` | no | Defaults to `student`. The value sent is accepted as-is (see [Security](../../SECURITY.md)) |
| `photo` | no (UI requires it) | Image only, max 5 MB |

**Response 201:**

```json
{
  "message": "User registered successfully",
  "token": "<jwt>",
  "user": {
    "id": "...", "name": "...", "email": "...", "role": "student",
    "studentId": "...", "college": "...", "roomNumber": "...",
    "photo": "http://localhost:5000/api/images/<id>",
    "waste": 0, "totalFine": 0, "pendingFine": 0, "score": 0
  }
}
```

**Errors:** 400 missing fields / user exists / short password · 500 server error.

### 2.3 `POST /api/auth/login`

**Request:**

```json
{ "email": "student@example.com", "password": "..." }
```

**Response 200:**

```json
{ "message": "Login successful", "token": "<jwt>", "user": { "id": "...", "email": "...", "role": "student" } }
```

**Errors:** 400 missing fields · 404 user not found · 401 invalid credentials.

### 2.4 `GET /api/auth/profile` (JWT)

Returns the logged-in user without the password: `id, name, email, role, studentId, college, roomNumber, photo (absolute URL), waste, totalFine, pendingFine, score, monthlyData[]`.

### 2.5 `GET /api/auth/students`

Returns an array of all students. Totals are **recalculated from `monthlyData`**:

```json
[{
  "id": "...", "name": "...", "email": "...", "role": "student",
  "studentId": "...", "college": "...", "roomNumber": "...", "photo": "<gridfs id>",
  "waste": 0, "weight": 0, "totalFine": 0, "pendingFine": 0, "finesCollected": 0,
  "score": 0, "monthlyData": [ ... ]
}]
```

### 2.6 `GET /api/auth/students/:studentId`

Same fields as above for one student (`photo` is an absolute URL, no `role`/`finesCollected`). 404 if not found.

### 2.7 `DELETE /api/auth/students/:studentId`

Deletes the student, the face-auth copy and the GridFS photo. Response: `{ "message": "Student deleted successfully" }`.

### 2.8 `GET /api/auth/analytics/monthly`

```json
{
  "monthlyData": [
    { "year": 2025, "month": 6, "monthName": "Jun",
      "totalWaste": 0, "totalFinesCollected": 0,
      "topStudents": [ { "id": "...", "name": "...", "studentId": "...", "waste": 0, "fines": 0 } ] }
  ],
  "currentMonthTopStudents": [ ... ],
  "summary": { "totalWaste": 0, "totalFinesCollected": 0, "currentMonth": { ... } }
}
```

`monthlyData` always has 6 entries (oldest to newest). `topStudents` has at most 5 entries, sorted by waste.

### 2.9 `POST /api/auth/waste/add`

**Request:** `{ "studentId": "...", "wasteAmount": 120, "fineAmount": 50 }`

> **Known bug:** the monthly entry is changed on a different copy of the document, so only root totals are saved. See [Known Limitations](../project/KNOWN_LIMITATIONS.md#4-backend-and-data).

### 2.10 `PUT /api/auth/students/:studentId/markPaid`

Moves all pending fines (from every month) into **this month's** `finesCollected` and sets every month's `finesPending` to 0.

```json
{ "message": "Fine marked as paid successfully",
  "student": { "id": "...", "name": "...", "studentId": "...", "totalFine": 0, "pendingFine": 0, "paidThisMonth": 0 } }
```

### 2.11 `POST /api/auth/students/:studentId/sendWarning`

Logs the warning on the server console and returns `{ "message": "Warning sent successfully", "student": { ... } }`. **No e-mail is sent.**

---

## 3. Complaints: `/api/complaints`

Route file: [`routes/complaintRoutes.js`](../../edai2/Backend/routes/complaintRoutes.js) · Controller: [`controllers/complaintController.js`](../../edai2/Backend/controllers/complaintController.js)

| Method | Path | Intended access | Enforced in code | Used by |
|---|---|---|---|---|
| POST | `/api/complaints/public` | Public | None (by design) | Landing page |
| POST | `/api/complaints` | Student | JWT | Student Feedback |
| GET | `/api/complaints/mine` | Student | JWT | Not called by any UI |
| GET | `/api/complaints` | Admin | JWT **and** admin role | Admin Complaints |
| PATCH | `/api/complaints/:id/status` | Admin | JWT **and** admin role | Admin Complaints |

**`POST /api/complaints/public`:** `{ subject, category?, priority?, description, name?, email? }` → 201 complaint document.

**`POST /api/complaints`:** `{ subject, category, priority?, description, anonymous? }` → 201 complaint. If `anonymous` is true, `student` is stored as `null`.

**`GET /api/complaints`:** optional query `status`, `category`, `priority`, `q` (text search in subject/description) → array, newest first, with `student` populated (`name, email, studentId, college, roomNumber`).

**`PATCH /api/complaints/:id/status`:** `{ "status": "pending" | "in_progress" | "resolved" }` → updated complaint. 400 for other values.

---

## 4. Images, Sync and Aggregates (Main Backend)

| Method | Path | Intended access | Enforced in code | Used by | Source |
|---|---|---|---|---|---|
| POST | `/api/images` | Internal | **None** | Not called by any UI | `routes/imageRoutes.js` |
| GET | `/api/images/:id` | Public (photo display) | None | Portal, kiosk | same |
| POST | `/api/sync/login` | Face kiosk | **None** | Face kiosk | `routes/syncRoutes.js` |
| POST | `/api/sync/logout` | Face kiosk | **None** | Face kiosk | same |
| POST | `/api/users/:id/aggregate` | Internal | **None** | Face kiosk | `routes/userAggregates.js` |
| POST | `/api/users/:id/monthly` | Admin/internal | **None** | Not called by any UI | same |
| GET | `/uploads/*` | — | None | Not used | `server.js` line 40 |
| GET | `/` | Public | None | Health text | `server.js` line 42 |

**`POST /api/images`:** `multipart/form-data` with field `image` (max 5 MB) → `{ id, filename, url }`.

**`GET /api/images/:id`:** streams the image. 404 if missing, 400 if the id is invalid.

**`POST /api/sync/login`** and **`POST /api/sync/logout`:**

```json
// request
{ "studentId": "..." }
// response 200
{ "success": true, "message": "Login sync completed successfully",
  "data": { "success": true, "studentId": "...", "month": "2025-6" } }
// response 400
{ "success": false, "message": "Login sync failed", "error": "..." }
```

The logout call takes **at least about 6 seconds** because it waits for the device (see [Data Flow](../architecture/DATA_FLOW.md#5-logout-sync-firebase--mongodb)).

**`POST /api/users/:id/aggregate`** (`:id` is the MongoDB `_id`): recalculates root totals from `monthlyData` → `{ message, user }`.

**`POST /api/users/:id/monthly`:** `{ year, month, waste?, finesCollected?, finesPending?, totalFines?, score? }` → adds or updates that month and recalculates totals → `{ message, user }`.

> **Note:** the two `/api/users` routes return the full user document. See [Security Policy](../../SECURITY.md).

---

## 5. Face Server

Source: [`react-face-auth-master/server/index.js`](../../react-face-auth-master/server/index.js)

| Method | Path | Enforced in code | Request | Response |
|---|---|---|---|---|
| GET | `/api/health` | None | — | `{ "ok": true }` |
| POST | `/api/users` | **None** | `multipart/form-data`: `image`, `fullName`, `userId` | 201 `{ id, filename, contentType, metadata, url }` |
| GET | `/api/users` | **None** | — | Array of all photos: `{ id, filename, uploadDate, length, contentType, metadata: { fullName, userId }, url }` |
| GET | `/api/images/:id` | None | — | Image stream |

The face kiosk uses `GET /api/users` and `GET /api/images/:id`. Photos are normally uploaded through the main backend's sign-up, not through `POST /api/users`.

---

## 6. Routes Listed in the Old README That Do Not Exist

| Old README route | Actual situation |
|---|---|
| `POST /api/auth/register` | Use `POST /api/auth/signup` |
| `GET /api/auth/me` | Use `GET /api/auth/profile` |
| `PUT /api/complaints/:id` | Only `PATCH /api/complaints/:id/status` exists |
| `DELETE /api/complaints/:id` | Not implemented |
| `POST /api/sync/waste` | Not implemented; waste is written by the device to Firebase |
| `GET /api/sync/data` | Not implemented |
| `GET /api/users/leaderboard` | Not implemented; top-5 is part of `/api/auth/analytics/monthly` |
| `GET /api/users/stats/:email` | Not implemented |
