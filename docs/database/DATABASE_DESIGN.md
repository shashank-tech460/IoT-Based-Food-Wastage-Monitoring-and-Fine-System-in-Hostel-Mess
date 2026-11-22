# Database Design

> **Related documents:** [Architecture](../architecture/ARCHITECTURE.md) · [Data Flow](../architecture/DATA_FLOW.md) · [API Documentation](../api/API_DOCUMENTATION.md) · [MongoDB, Mongoose and GridFS (learning)](../learning/07_MONGODB_MONGOOSE_GRIDFS.md) · [Firebase RTDB (learning)](../learning/05_FIREBASE_REALTIME_DATABASE.md)

Smart Sentinel uses **two databases**:

| Database | Type | Role |
|---|---|---|
| MongoDB | Document database | Permanent record: users, monthly waste and fines, complaints, photos |
| Firebase Realtime Database | Cloud JSON tree with live updates | Temporary "current session" data shared by the device, kiosk, portal and backend |

![Data model](../diagrams/png/08-data-model.png)

*Figure 1: MongoDB collections and the Firebase Realtime Database tree. Source: [`08-data-model.svg`](../diagrams/source/08-data-model.svg)*

---

## 1. MongoDB: Mongoose Collections

The main backend connects with `mongoose.connect(process.env.MONGO_URI)` ([`config/db.js`](../../edai2/Backend/config/db.js) line 7). The database name is whatever `MONGO_URI` contains; if the URI has no database name, MongoDB's default database (`test`) is used.

### 1.1 Collection `users`

Model: [`edai2/Backend/models/User.js`](../../edai2/Backend/models/User.js). Automatic `createdAt` and `updatedAt` timestamps.

| Field | Type | Rules | Meaning |
|---|---|---|---|
| `name` | String | — | Full name |
| `email` | String | required, unique, lowercase | Login e-mail |
| `password` | String | required | bcrypt hash |
| `role` | String | `student` or `admin`, default `student` | Access level |
| `studentId` | String | **not unique, not indexed** | College ID; used as the link key with Firebase and photos |
| `college` | String | — | College name |
| `roomNumber` | String | — | Hostel room |
| `photo` | String | — | GridFS file id of the registration photo |
| `waste` | Number | default 0 | Total waste across all months |
| `weight` | Number | default 0 | Total weight (legacy field) |
| `totalFine` | Number | default 0 | Total fines across months |
| `pendingFine` | Number | default 0 | Unpaid fines across months |
| `score` | Number | default 0 | Average of monthly scores (no behaviour-based calculation exists) |
| `monthlyData` | Array of sub-documents | — | One entry per month (below) |

**`monthlyData` sub-document:**

| Field | Type | Meaning |
|---|---|---|
| `year` | Number (required) | e.g. 2025 |
| `month` | Number (required) | 1–12 |
| `waste` | Number | Waste this month |
| `weight` | Number | Weight this month (legacy) |
| `finesCollected` | Number | Fines paid this month |
| `finesPending` | Number | Fines not yet paid for this month |
| `totalFines` | Number | Kept equal to collected + pending by the sync code |
| `score` | Number | Monthly score (only from stored/default values) |

Root fields (`waste`, `totalFine`, `pendingFine`, `score`) are **derived** from `monthlyData` by the logout sync and by the aggregate endpoint. The student list and analytics APIs recalculate totals from `monthlyData` on every request.

### 1.2 Collection `complaints`

Model: [`edai2/Backend/models/Complaint.js`](../../edai2/Backend/models/Complaint.js). Timestamps enabled.

| Field | Type | Rules | Meaning |
|---|---|---|---|
| `student` | ObjectId → `users` | default `null` | Who submitted it (null for public or anonymous) |
| `subject` | String | required, trimmed | Title |
| `category` | String | `general`, `suggestion`, `complaint`, `doubt`, `technical`, `other` | Type |
| `priority` | String | `low`, `medium`, `high`, `urgent`; default `low` | Urgency |
| `description` | String | required, max 1000 characters | Details (the UI limits input to 500) |
| `anonymous` | Boolean | default false | Hide the student link |
| `status` | String | `pending`, `in_progress`, `resolved`; default `pending` | Workflow state |
| `source` | String | `student` or `public` | Which form was used |
| `contactName`, `contactEmail` | String | default null | From the public form only |

### 1.3 Relationships

| Relationship | Type | How |
|---|---|---|
| `complaints.student` → `users._id` | Many-to-one | Mongoose `ref: "User"`, used with `.populate()` in the admin list |
| `users.photo` → GridFS `images.files._id` | One-to-one | Stored as a string id |
| `users.studentId` ↔ GridFS `metadata.userId` ↔ Firebase `/lastDetected/id` | Logical key | Plain string match; not enforced by the database |

---

## 2. MongoDB: GridFS and the Face-Auth Collection

GridFS stores large files by splitting them into chunks in two collections.

| Collection | Written by | Read by | Contents |
|---|---|---|---|
| `images.files` | Backend sign-up, backend `POST /api/images`, face server `POST /api/users` | Face server `GET /api/users` | File info + `metadata: { fullName, userId }` |
| `images.chunks` | same | Backend and face server `GET /api/images/:id` | Binary photo data |
| `users` (face-auth copy) | Backend sign-up ([`authController.js`](../../edai2/Backend/controllers/authController.js) lines 35–51) | **Never read**; deleted together with the student | `{ fullName, userId, email, image, createdAt }` |

### 2.1 Which database are these in?

| Program | Database used for GridFS | Source |
|---|---|---|
| Main backend (sign-up upload) | `FACE_AUTH_DB` → else `MONGO_DB` → else `faceauth` | `authController.js` lines 9–10 |
| Main backend (`/api/images`) | `MONGO_DB` → else `MONGO_DB_NAME` → else `smart-sentinel` | `server.js` line 21 |
| Face server | its own `MONGO_DB` → else `faceauth` | `server/index.js` lines 11–12 |

> **Configuration rule:** set the same database name for all three, or the kiosk will not find the photos uploaded at sign-up. See [Setup Guide](../guides/SETUP_GUIDE.md#4-environment-variables).

> **Caution:** if this database is also the Mongoose database, the face-auth `users` documents are written into the **same** `users` collection as real accounts. They have no password or role, so they cannot log in, but they mix with real data. The [Setup Guide](../guides/SETUP_GUIDE.md#41-main-backend-edai2backendenv) therefore recommends a separate `MONGO_DB` name (for example `smart-sentinel-files`) shared by the backend and the face server.

---

## 3. Firebase Realtime Database Tree

The Firebase database is one JSON tree. These paths were found in the code:

```text
/
├── solve: true | false                 ← toggled by the device (hand detected)
├── Threshold
│   ├── value: number                   ← set by admin page
│   └── updatedAt: timestamp
├── lastDetected                        ← the current session
│   ├── check: true | false             ← open (true) / close (false) the lid
│   ├── id: "studentId"
│   ├── fullName, picture, detectedAt
│   ├── waste, totalFine, pendingFine, score, weight   ← student totals from MongoDB
│   └── month
│       ├── year, month
│       ├── waste                       ← device adds each disposal here
│       ├── finesPending                ← device adds each fine here
│       ├── finesCollected, totalFines, score
│       └── weight                      ← watched by the inactive backend processor
├── First: number                       ← device: weight after lid opened (debug)
├── Second: number                      ← device: weight after lid closed (debug)
└── students
    └── {studentId}                     ← kiosk copy of monthly data (not synced to MongoDB)
        ├── monthlyData: [ ... ]
        └── waste, totalFine, pendingFine, score
```

| Path | Writers | Readers |
|---|---|---|
| `/solve` | Firmware | Face kiosk (`Layout.jsx`, `Login.jsx`), firmware |
| `/lastDetected/check` | Face kiosk (`Home`, `Login`, `Protected`), logout sync | Firmware |
| `/lastDetected` (other fields) | Face kiosk, login sync, logout sync | Logout sync |
| `/lastDetected/month/waste`, `/finesPending` | Firmware, face kiosk, login/logout sync | Firmware, logout sync |
| `/Threshold`, `/Threshold/value` | Main frontend (Threshold page) | Firmware, main frontend, inactive processor |
| `/First`, `/Second` | Firmware | Nobody (debug values) |
| `/students/{id}` | Face kiosk, inactive processor | Face kiosk |

> **Security rules:** the repository contains no Firebase security rules. The browser apps write to this database **without signing in**. Whether the live database allows this is **unverified**. See [Security Policy](../../SECURITY.md).

---

## 4. How MongoDB and Firebase Stay in Sync

| Moment | Direction | Function | What is copied |
|---|---|---|---|
| Face recognised | MongoDB → Firebase | `syncLogin` | Student totals and this month's values into `/lastDetected` |
| Student logs out | Firebase → MongoDB | `syncLogout` | `/lastDetected/month` replaces this month in `monthlyData`; totals recalculated |

Limitations of this design:

- Only **one** session at a time (`/lastDetected` is a single node).
- Logout sync relies on a fixed wait (about 6 s) plus polling (up to 5 s).
- `/students/{id}` in Firebase is never copied to MongoDB.
- No transactions: a fast second session can overwrite the first.

Full details: [Data Flow](../architecture/DATA_FLOW.md#4-login-sync-mongodb--firebase).

---

## 5. Indexing and Integrity Gaps

| Gap | Effect |
|---|---|
| `studentId` not unique | Two students with the same ID would confuse face matching and sync |
| No index on `studentId` | Lookups scan the collection (fine at prototype scale) |
| Face-auth `users` may share the Mongoose `users` collection | Mixed documents |
| No schema validation in Firebase | Any writer can store any shape |
