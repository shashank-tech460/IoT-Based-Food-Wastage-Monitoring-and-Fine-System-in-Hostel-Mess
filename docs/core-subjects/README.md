# Core Computer Science Subjects in Smart Sentinel

> **Related:** [Documentation Index](../README.md) · [Interview Preparation](../interview/INTERVIEW_PREPARATION.md) · [Technical Questions](../interview/TECHNICAL_QUESTIONS.md)

Interviewers often ask: *"Where did you use OOPS? Which DBMS concepts? How does OS or networking knowledge apply to your project?"* This section answers those questions using **only what is actually in the Smart Sentinel source code**.

---

## 1. Documents in This Section

| Document | What it answers |
|---|---|
| [OOPS](OOPS.md) | Where (and where not) object-oriented ideas appear |
| [DBMS](DBMS.md) | Collections, schemas, CRUD, keys, relationships, consistency, two-database sync |
| [Operating Systems](OPERATING_SYSTEMS.md) | Processes, threads, event loop, blocking vs non-blocking, embedded execution |
| [Computer Networks](COMPUTER_NETWORKS.md) | Client–server, ports, TCP, HTTP/HTTPS, Wi-Fi, Firebase, latency, failures |
| [DSA](DSA.md) | Arrays, objects as maps, searching, sorting, aggregation, complexity |
| [Software Engineering](SOFTWARE_ENGINEERING.md) | Modularity, validation, error handling, testing, configuration, version control |
| [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md) | Project-based question bank with answers and follow-ups |

## 2. Implementation Status Labels

| Label | Meaning |
|---|---|
| **Directly implemented** | The team's code does this |
| **Partially demonstrated** | The idea appears, but incompletely or informally |
| **Used through a library/runtime** | A library, framework, database or runtime does it for the project |
| **Theoretical relevance only** | Useful for discussion, but not present in the code |
| **Not found in implementation** | Searched for and not present |

## 3. Project-to-Subject Mapping (verified against source)

| Academic Subject | Concept | Actual Project Module | Source File | Implementation Status | Interview Explanation |
|---|---|---|---|---|---|
| OOPS | Classes written by the team | — | — | Not found in implementation | "We didn't write custom classes; the code is functional and modular." |
| OOPS | Objects from library classes | Firmware, backend | `Sem5_Edai2.ino` (`Servo myServo`, `HX711 scale`); `config/gridfs.js` (`new GridFSBucket`) | Used through a library/runtime | "We create and use objects such as the servo and scale and call their methods." |
| OOPS | Encapsulation | GridFS module | `edai2/Backend/config/gridfs.js` | Partially demonstrated | "The bucket is a private module variable; others use exported functions only." |
| OOPS | Abstraction | Sync, auth middleware | `utils/syncLogin.js`, `middleware/authMiddleware.js` | Partially demonstrated | "`syncLogin(studentId)` hides all Firebase and MongoDB details." |
| OOPS | Inheritance / polymorphism | — | — | Not found in implementation | "Not used; React components are functions, not classes." |
| OOPS | Composition | Admin layout; user document | `pages/Admin/AdminLayout.jsx`; `models/User.js` | Directly implemented | "The layout combines a sidebar and the current page; a user has many monthly records." |
| DBMS | Schema and validation | Mongoose models | `models/User.js`, `models/Complaint.js` | Directly implemented | "Required, unique, enum and maxlength rules are defined in schemas." |
| DBMS | CRUD | Controllers, sync | `controllers/authController.js`, `controllers/complaintController.js`, `utils/syncLogout.js` | Directly implemented | "Create on sign-up, read for dashboards, update on sync and payment, delete on student removal." |
| DBMS | Primary / unique keys | Users | `models/User.js` (`_id`, unique `email`) | Directly implemented | "`_id` is automatic; e-mail has a unique index; `studentId` should be but isn't." |
| DBMS | Embedding vs referencing | Users, complaints | `models/User.js` (`monthlyData`); `models/Complaint.js` (`ref: "User"`) | Directly implemented | "Monthly data is embedded; complaints reference users and are populated." |
| DBMS | Indexing | Users | `models/User.js` | Partially demonstrated | "Only `_id` and e-mail are indexed." |
| DBMS | Aggregation | Analytics | `authController.js` `getMonthlyAnalytics` | Partially demonstrated (in JavaScript, no pipeline) | "We aggregate with `reduce` in Node.js, not MongoDB's pipeline." |
| DBMS | Transactions | — | — | Not found in implementation | "Single-document updates are atomic; no multi-document transactions." |
| DBMS | Synchronisation between databases | Login/logout sync | `utils/syncLogin.js`, `utils/syncLogout.js` | Directly implemented | "MongoDB → Firebase at login, Firebase → MongoDB at logout." |
| OS | Processes | Five programs | `server.js`, `server/index.js`, Vite configs | Used through a library/runtime | "At least four Node.js processes run, each on its own port." |
| OS | Single-threaded event loop | Backend | `utils/syncLogout.js` (`await wait(6000)`) | Used through a library/runtime | "The 6-s wait is non-blocking, so other requests continue." |
| OS | Asynchronous I/O | Backend, frontends | `config/gridfs.js` (Promise-wrapped stream) | Directly implemented | "We use async/await and wrap stream events in Promises." |
| OS | Concurrency issue | Face kiosk | `react-face-auth-master/src/pages/Login.jsx` (`setInterval` async) | Directly implemented (bug) | "New scans start before old ones finish." |
| OS | Blocking execution | Firmware | `Sem5_Edai2.ino` (`delay`, `pulseIn`, Wi-Fi loop) | Directly implemented | "On the ESP8266, `delay(2000)` stops everything." |
| OS | Memory management | Uploads, image streaming | `routes/authRoutes.js` (memoryStorage); `routes/imageRoutes.js` (`pipe`) | Partially demonstrated | "Uploads are buffered in RAM with a 5 MB limit; downloads are streamed." |
| CN | Client–server + REST | All servers | `routes/*.js`, `vite.config.js` | Directly implemented | "React clients call Express REST APIs." |
| CN | Ports | All programs | `server.js` (5000), `vite.config.js` (5175), `server/index.js` (5174) | Directly implemented | "5000 backend, 5175 portal, 5173 kiosk, 5174 face server." |
| CN | Proxy and CORS | Frontends, backend | `edai2/frontend/vite.config.js`; `server.js` (`cors()`) | Directly implemented | "Vite proxies `/api`; the kiosk's direct calls rely on CORS." |
| CN | Wi-Fi | Firmware | `Sem5_Edai2.ino` (`WiFi.begin`) | Directly implemented | "The ESP8266 joins Wi-Fi in station mode." |
| CN | HTTPS / TLS | Firebase traffic | Firebase libraries | Used through a library/runtime | "Only Firebase traffic is encrypted; local APIs use HTTP." |
| CN | TCP vs UDP | All traffic | — | Used through a library/runtime (TCP); UDP not found | "Everything runs over TCP for reliable delivery." |
| CN | Timeouts / retries | — | — | Not found in implementation | "No request timeouts or retries are configured." |
| DSA | Linear search | Sync, payment | `utils/syncLogin.js` (`.find` month) | Directly implemented | "O(m) search for the current month." |
| DSA | Reduction | Totals | `utils/syncLogout.js` (`reduce`) | Directly implemented | "O(m) sums and averages." |
| DSA | Sorting + top-N | Analytics | `authController.js` (`sort`, `slice(0,5)`) | Directly implemented | "O(k log k) sort, take five." |
| DSA | Hash map (object) | Face kiosk | `Login.jsx` (`labelToAccount`) | Directly implemented | "O(1) lookup from student ID to details." |
| DSA | Nearest-neighbour search | Face matching | `Login.jsx` (`FaceMatcher`) | Used through a library/runtime | "Euclidean distance over 128-D vectors, O(L) per face." |
| DSA | Stacks, queues, sets, graphs | — | — | Not found in implementation | "Not needed in this project." |
| SE | Modular architecture | Backend folders | `edai2/Backend/` | Directly implemented | "Routes, middleware, controllers and models are separated." |
| SE | Configuration management | Backend | `.env.example`, `dotenv` | Partially demonstrated | "Environment variables, but some values are hard-coded." |
| SE | Input validation | Controllers, schemas | `authController.js`, `models/*.js` | Partially demonstrated | "Required fields and enums are checked; numbers are not." |
| SE | Error handling | Controllers, sync | `controllers/*.js`, `utils/sync*.js` | Partially demonstrated | "try/catch and result objects; some silent failures." |
| SE | Automated testing | — | — | Not found in implementation | "No automated tests yet; manual checklist documented." |
| SE | Version control | Repository | Git, `.gitignore` | Partially demonstrated | "One commit on `main`; no branching workflow." |

## 4. Suggested Answer Strategy

1. **Start with the honest status** ("directly implemented", "through a library", or "not used").
2. **Give one concrete example** with the file name.
3. **Explain the concept briefly** in your own words.
4. **Mention a limitation or improvement** to show depth.

Example:

> "DBMS: we use MongoDB with Mongoose schemas. Each user embeds a `monthlyData` array, which is a one-to-many relationship modelled by embedding. Complaints reference users by ObjectId, and we use `populate` to fetch the student. The weak point is that `studentId`, our link to Firebase, is not unique or indexed. I would add a unique index."

## 5. Where Else to Look

| Topic | Existing document |
|---|---|
| Technology choices | [Technology Why and Why Not](../interview/TECHNOLOGY_WHY_AND_WHY_NOT.md) |
| Technology deep dives | [Learning Path](../learning/README.md) |
| General technical questions | [Technical Questions](../interview/TECHNICAL_QUESTIONS.md) |
| Project-specific viva | [Viva Preparation](../interview/VIVA_PREPARATION.md) |
