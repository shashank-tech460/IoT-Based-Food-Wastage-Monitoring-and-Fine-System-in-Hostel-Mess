# Database Management Systems (DBMS) in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Database Design](../database/DATABASE_DESIGN.md) (full schemas) · [MongoDB learning guide](../learning/07_MONGODB_MONGOOSE_GRIDFS.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#2-dbms)

This page explains DBMS concepts using the real data layer. Full field lists are in [Database Design](../database/DATABASE_DESIGN.md) and are not repeated here.

---

## 1. Two Databases, Two Roles

| Database | Type | Role in project | Analogy |
|---|---|---|---|
| **MongoDB** | Document database (NoSQL) | Permanent record: users, monthly waste and fines, complaints, photos | Filing cabinet |
| **Firebase Realtime Database** | Cloud JSON tree with live updates | Current session shared by device, kiosk, portal and backend | Whiteboard |

**How to answer "Why MongoDB?":** "Each student's monthly history fits naturally inside the student document, the schema could change during development, and it works well with Node.js through Mongoose. Firebase was used separately because the ESP8266 has a ready library for it and it pushes live updates."

## 2. Database, Collection, Document, Field

| DBMS term (relational) | MongoDB term | Smart Sentinel example |
|---|---|---|
| Database | Database | Name taken from `MONGO_URI` (Mongoose) and `MONGO_DB` (GridFS) |
| Table | Collection | `users`, `complaints`, `images.files`, `images.chunks` |
| Row | Document | One student |
| Column | Field | `email`, `studentId`, `pendingFine` |
| Nested table | Embedded array | `monthlyData` inside each user |

`mongoose.model("User", userSchema)` (`models/User.js` line 34) maps to the collection **`users`** (Mongoose lower-cases and pluralises the model name).

## 3. Schema Design and Validation

MongoDB does not force a schema, but **Mongoose adds one in the application**.

| Validation | Example | Source | Status |
|---|---|---|---|
| Required | `email: { required: true }` | `models/User.js` line 6 | Directly implemented |
| Unique | `email: { unique: true }` (creates a unique index) | line 6 | Directly implemented |
| Normalisation of input | `lowercase: true` on email; `trim: true` on complaint subject | `User.js` 6, `Complaint.js` 6 | Directly implemented |
| Enumerations | `role: ["student","admin"]`; complaint `category`, `priority`, `status` | `User.js` 8, `Complaint.js` 7–12 | Directly implemented |
| Length | `description: { maxlength: 1000 }` | `Complaint.js` 9 | Directly implemented |
| Defaults | numeric fields default 0; `status: "pending"` | both models | Directly implemented |
| Timestamps | `{ timestamps: true }` adds `createdAt`, `updatedAt` | both models | Directly implemented |
| Controller checks | Required fields, password ≥ 8, allowed status list | `authController.js` 57–68, `complaintController.js` 94–95 | Directly implemented |
| Firebase validation rules | — | none in repository | Not found in implementation |

## 4. Keys and Identifiers

| Concept | In Smart Sentinel | Status |
|---|---|---|
| Primary key | `_id` (ObjectId) created automatically for every document | Used through a library/runtime |
| Unique key | `email` (unique index) | Directly implemented |
| Business key | `studentId`, used to link MongoDB, GridFS metadata and Firebase | Directly implemented, **but not unique and not indexed** |
| Foreign key | `complaints.student` stores a user `_id` (`ref: "User"`) | Partially demonstrated (MongoDB does not enforce it) |
| Composite key | `(year, month)` identifies a month inside `monthlyData`; uniqueness is enforced only by code that searches before inserting | Partially demonstrated |

**Interview point:** "Our weakest key is `studentId`. It joins three systems but the database does not guarantee it is unique. I would add `unique: true`."

## 5. CRUD Operations: Where Data Is Written, Read, Updated, Deleted

| Operation | MongoDB / Mongoose call | Where | Source |
|---|---|---|---|
| **Create** | `User.create(...)` | Sign-up; CLI user creation; seed scripts | `authController.js` 87, `scripts/createUserCLI.js` 41 |
| Create | `Complaint.create(...)` | Student and public feedback | `complaintController.js` 15, 41 |
| Create | `db.collection("users").insertOne(...)` | Face-auth copy at sign-up | `authController.js` 47 |
| Create | GridFS `openUploadStream` | Photo upload | `config/gridfs.js` 23, `authController.js` 19 |
| **Read** | `User.findOne({ email })` | Login | `authController.js` 140 |
| Read | `User.find({ role: 'student' }).select('-password')` | Student list, analytics | `authController.js` 187, 532 |
| Read | `Complaint.find(filter).sort(...).populate(...)` | Admin complaint list | `complaintController.js` 76–78 |
| Read | GridFS `openDownloadStream(id)` | Photo display | `config/gridfs.js` 32 |
| **Update** | modify document → `user.save()` | Login sync, logout sync, mark paid, aggregate, monthly | `syncLogout.js` 203, `authController.js` 457 |
| Update | `Complaint.findByIdAndUpdate(id, { status }, { new: true })` | Complaint status | `complaintController.js` 97 |
| **Delete** | `User.deleteOne({ _id })` | Delete student | `authController.js` 299 |
| Delete | `deleteMany({ userId })` + `bucket.delete(oid)` | Remove face-auth copy and photo | `authController.js` 281, 287 |
| Delete | `User.deleteMany({})` | Seed script (deletes everything) | `seedData.js` 14 |

**Projection:** `.select('-password')` excludes the password hash from query results (`authController.js` 172, 187).

**Firebase CRUD:** `set` (create/replace), `update` (partial update), `get` / `once('value')` (read), `onValue` (subscribe). See [Firebase learning guide](../learning/05_FIREBASE_REALTIME_DATABASE.md#4-how-does-it-work). No Firebase deletes are performed.

## 6. Relationships and Data Modelling

| Relationship | Modelling choice | Source | Status |
|---|---|---|---|
| User **1 : many** monthly records | **Embedded** array `monthlyData` | `models/User.js` 20–29 | Directly implemented |
| Complaint **many : 1** user | **Reference** `student: ObjectId, ref: "User"` + `.populate()` | `models/Complaint.js` 5 | Directly implemented |
| User 1 : 1 photo | Reference by id string `photo` → GridFS file | `authController.js` 95 | Directly implemented |
| User ↔ Firebase session | Logical key `studentId` = `/lastDetected/id` | sync utilities | Directly implemented |

**`populate()` vs SQL JOIN:** `populate` runs a second query and merges the results in the application. It is not a server-side join.

### Normalisation and redundancy

The `users` document stores **both** monthly values and root totals (`waste`, `totalFine`, `pendingFine`). The totals can be derived from `monthlyData`, so they are **redundant (denormalised)**.

| Effect | Evidence |
|---|---|
| Faster reads of totals | `getProfile` returns stored root fields directly |
| Risk of inconsistency (update anomaly) | Root fields are recomputed only by logout sync and the aggregate route; the student list API recalculates from `monthlyData` every time because the stored totals may be stale (`authController.js` 189–218) |
| A known bug caused by this | `addWasteData` updates root totals but loses the monthly change ([Known Limitations](../project/KNOWN_LIMITATIONS.md#4-backend-and-data)) |

## 7. Indexing

| Index | Created by | Status |
|---|---|---|
| `_id` | MongoDB automatically | Used through a library/runtime |
| `email` (unique) | `unique: true` in the schema (Mongoose creates it) | Directly implemented |
| `studentId` | — | **Not found** (lookups by `studentId` scan the collection) |
| GridFS `files_id` / `n` on chunks | GridFS driver | Used through a library/runtime |

**Interview point:** "Login looks up by email, which is indexed. Sync looks up by `studentId`, which is not, so it is a full collection scan. That is fine for a prototype but should be indexed."

## 8. Aggregation

| Approach | Status |
|---|---|
| MongoDB aggregation pipeline (`$match`, `$group`, ...) | **Not found in implementation** |
| Aggregation in JavaScript after `find()` (`reduce`, `sort`, `slice`) | **Directly implemented** in `getMonthlyAnalytics`, `getAllStudents`, `userAggregates.js` |

```js
// authController.js getAllStudents: totals computed in the app
const wasteSum = m.reduce((s, md) => s + (Number(md.waste) || 0), 0);
```

An aggregation pipeline would move this work into the database server.

## 9. Consistency, Atomicity and Transactions

| Concept | Situation in the code | Status |
|---|---|---|
| Single-document atomicity | Each `save()` updates one document atomically (MongoDB guarantee) | Used through a library/runtime |
| Multi-document transactions | Not used (for example, deleting a user and its photo are separate operations) | Not found in implementation |
| Read-modify-write races | Sync and mark-paid read a document, change it in Node.js and save it. Two overlapping requests for the same student could overwrite each other (*lost update*) | Theoretical risk, relevant |
| Consistency across two databases | Firebase → MongoDB copy happens later at logout (*eventual consistency*), with a fixed wait | Partially demonstrated |
| Atomic update operators (`$inc`, `$push`) | Not used | Not found in implementation |

**How to answer "Do you use transactions?":** "No. Each update touches one student document, which MongoDB updates atomically. But we read, modify in JavaScript and save, so two simultaneous updates could lose one. Using `$inc` or a transaction would fix that."

## 10. Authentication and Authorization at the Data Level

| Layer | Situation | Status |
|---|---|---|
| MongoDB server authentication | Depends on the connection string; not configured in the repository | Theoretical relevance only |
| API-level authentication (JWT) | Some routes use `protect` | Partially demonstrated |
| API-level authorization (role) | Only complaint list/status check `role === "admin"` | Partially demonstrated |
| Hiding sensitive fields | `.select('-password')` in most reads; two routes return full documents | Partially demonstrated |
| Firebase security rules | Not in repository; unverified | Not found in implementation |

Details: [API Documentation](../api/API_DOCUMENTATION.md), [Security Policy](../../SECURITY.md).

## 11. Firebase Realtime Database as a DBMS

| Property | Firebase RTDB in this project |
|---|---|
| Data model | One JSON tree (hierarchical). Paths such as `/lastDetected/month/waste` |
| Schema | None enforced |
| Queries | Only direct path reads; no filtering or sorting queries used |
| Real-time | Listeners (`onValue`) in the kiosk; polling from the device |
| Concurrency control | Last write wins; no transactions used |

Path list: [Database Design § 3](../database/DATABASE_DESIGN.md#3-firebase-realtime-database-tree).

## 12. Synchronisation Between the Two Databases

| Step | Direction | Function |
|---|---|---|
| Face recognised | MongoDB → Firebase | `syncLogin`: copies totals and current month to `/lastDetected` with `update()` |
| Session ends | Firebase → MongoDB | `syncLogout`: waits, polls, replaces the month in `monthlyData`, recomputes totals, rewrites `/lastDetected` |

**DBMS lessons:** two copies of the same data need a clear **owner** (source of truth), a **trigger** for copying, and **conflict handling**. Here MongoDB is the owner, the trigger is login/logout, and conflict handling is limited to a wait-and-poll approach. See [Data Flow](../architecture/DATA_FLOW.md#4-login-sync-mongodb--firebase).

## 13. SQL vs NoSQL for This Project

| Criterion | MongoDB (used) | SQL (e.g. PostgreSQL) |
|---|---|---|
| Monthly history | Embedded array in user | Separate `monthly_data` table with foreign key |
| Schema changes | Easy | Needs migrations |
| Uniqueness / foreign keys | Must be declared in Mongoose; FKs not enforced | Enforced by the database |
| Transactions | Available but not used here | Standard |
| Analytics | JS or aggregation pipeline | SQL `GROUP BY` |

Either would work. The code would benefit from stricter constraints whichever database is used.
