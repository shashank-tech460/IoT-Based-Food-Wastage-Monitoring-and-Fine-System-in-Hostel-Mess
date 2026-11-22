# Core-Subject Interview Questions

> **Related:** [Core Subjects Map](README.md) · [Technical Questions](../interview/TECHNICAL_QUESTIONS.md) (technology-focused, not repeated here) · [Viva Preparation](../interview/VIVA_PREPARATION.md)

Project-based questions on OOPS, DBMS, OS, CN, DSA and Software Engineering. Each answer gives:

1. **Direct answer**: what to say first
2. **Simple explanation**
3. **Project example**
4. **Source**
5. **Follow-up** and **follow-up answer**

Levels: 🟢 basic · 🟡 intermediate · 🔴 advanced.

## Contents

1. [OOPS](#1-oops)
2. [DBMS](#2-dbms)
3. [Operating Systems](#3-operating-systems)
4. [Computer Networks](#4-computer-networks)
5. [DSA](#5-dsa)
6. [Software Engineering](#6-software-engineering)

---

## 1. OOPS

### O1 🟢 Where is OOPS used in your project?

- **Direct answer:** We did not write custom classes. We use objects of library classes, such as `Servo` and `HX711` on the ESP8266 and `MongoClient`, `GridFSBucket` and Mongoose models in Node.js. OOP ideas like encapsulation and abstraction appear through modules and functions.
- **Simple explanation:** Using an object someone else designed is different from designing your own classes.
- **Project example:** `myServo.write(180)` closes the lid; `scale.get_units(10)` reads the weight.
- **Source:** `Sem5_Edai2/Sem5_Edai2.ino` lines 29, 46, 199, 207
- **Follow-up:** "So is your project object-oriented?"
- **Follow-up answer:** Not by design. It is mainly modular and functional. If I refactored the firmware, I would wrap the hardware in a `SmartBin` class.

### O2 🟢 Explain encapsulation using your implementation.

- **Direct answer:** Our GridFS module keeps the database client and bucket private and exposes only `uploadFromBuffer`, `downloadStreamById` and `getBucket`.
- **Simple explanation:** Hide the data; allow access only through chosen functions.
- **Project example:** `let bucket;` is not exported, so no other file can change it directly.
- **Source:** `edai2/Backend/config/gridfs.js` lines 5–33
- **Follow-up:** "That's a module, not a class. Is it still encapsulation?"
- **Follow-up answer:** Yes, at module level. ES modules give each file a private scope. In a class I would use private fields like `#bucket`.

### O3 🟢 Give an example of abstraction.

- **Direct answer:** `syncLogin(studentId)`. The caller gets `{ success }` and doesn't need to know about Firebase initialisation, MongoDB lookups or month creation.
- **Simple explanation:** Show what it does, hide how.
- **Project example:** The sync controller is only a few lines because the details are in the utility.
- **Source:** `edai2/Backend/utils/syncLogin.js`, `controllers/syncController.js`
- **Follow-up:** "Another example?"
- **Follow-up answer:** The `protect` middleware hides JWT verification behind one word in the route definition.

### O4 🟡 Did you use inheritance or polymorphism?

- **Direct answer:** No. There is no `class … extends` in our code, and the React components are function components.
- **Simple explanation:** Inheritance reuses a parent class; polymorphism lets one interface behave differently for different types. Neither was needed.
- **Project example:** Reuse is done with shared functions and component composition (for example `AdminLayout`).
- **Source:** Search of all project source files: no `class` or `extends`
- **Follow-up:** "Where could polymorphism help?"
- **Follow-up answer:** If we supported several bin types, a common interface like `measure()` with different implementations for each sensor would be a natural use.

### O5 🟡 What is composition and where do you use it?

- **Direct answer:** Building something from parts ("has-a"). The admin layout is a sidebar plus the current page, and a user document has many monthly records.
- **Simple explanation:** Combine small pieces instead of inheriting from a parent.
- **Project example:** `<AdminSidebar/>` + `<Outlet/>`.
- **Source:** `edai2/frontend/src/pages/Admin/AdminLayout.jsx`; `models/User.js` lines 20–29
- **Follow-up:** "Why prefer composition over inheritance?"
- **Follow-up answer:** It is more flexible: parts can be swapped or reused without a rigid class hierarchy.

### O6 🔴 Which SOLID principle does your code violate, and how would you fix it?

- **Direct answer:** Single responsibility. `authController.js` handles authentication, students, fines, warnings and analytics. Also, `initializeFirebase()` is duplicated in three files.
- **Simple explanation:** Each module should have one reason to change.
- **Project example:** Changing the analytics would mean editing the same file as login.
- **Source:** `controllers/authController.js`; `utils/syncLogin.js` line 19, `utils/syncLogout.js` line 19, `services/firebaseWasteProcessor.js` line 7
- **Follow-up:** "How would you split it?"
- **Follow-up answer:** `authController` (sign-up/login/profile), `studentController`, `fineController`, `analyticsController`, and one shared `config/firebase.js`.

---

## 2. DBMS

### D1 🟢 Why did you use MongoDB?

- **Direct answer:** Each student's monthly history fits inside the student document, the schema changed during development, and Mongoose integrates well with Node.js.
- **Simple explanation:** A document database stores JSON-like records, so nested data is natural.
- **Project example:** `monthlyData` is an array inside each user.
- **Source:** `edai2/Backend/models/User.js`
- **Follow-up:** "Would SQL have worked?"
- **Follow-up answer:** Yes, with a separate `monthly_data` table and a foreign key. SQL would also enforce uniqueness and relationships more strictly.

### D2 🟢 What is the difference between SQL and NoSQL?

- **Direct answer:** SQL uses fixed tables, joins and strong constraints; NoSQL (like MongoDB) uses flexible documents and favours embedding.
- **Simple explanation:** Spreadsheet-like tables vs folders of JSON files.
- **Project example:** In SQL, `monthlyData` would be its own table; in MongoDB it is embedded.
- **Source:** [DBMS § 13](DBMS.md#13-sql-vs-nosql-for-this-project)
- **Follow-up:** "When is NoSQL a bad choice?"
- **Follow-up answer:** When you need complex multi-table transactions and strict relational integrity, such as banking.

### D3 🟢 What is the primary key in your collections?

- **Direct answer:** MongoDB's automatic `_id` (ObjectId). E-mail also has a unique index.
- **Simple explanation:** A primary key uniquely identifies each record.
- **Project example:** Complaints store the user's `_id` in the `student` field.
- **Source:** `models/User.js` line 6; `models/Complaint.js` line 5
- **Follow-up:** "What about `studentId`?"
- **Follow-up answer:** It links MongoDB, photos and Firebase, but it is **not** unique or indexed. That is a weakness I would fix with `unique: true`.

### D4 🟢 How does the backend store fine information?

- **Direct answer:** In each user's `monthlyData` entry (`finesPending`, `finesCollected`, `totalFines`) plus root totals (`pendingFine`, `totalFine`).
- **Simple explanation:** Monthly detail plus a quick summary.
- **Project example:** Logout sync copies the month's fines from Firebase and recalculates the totals with `reduce`.
- **Source:** `models/User.js`; `utils/syncLogout.js` lines 170–203
- **Follow-up:** "Who calculates the fine?"
- **Follow-up answer:** The ESP8266 calculates it and writes it to Firebase; the backend stores it. See [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md).

### D5 🟡 Explain CRUD in your project.

- **Direct answer:** Create users at sign-up and complaints from forms; Read for login, dashboards and analytics; Update during sync, mark-paid and complaint status; Delete when an admin removes a student.
- **Simple explanation:** The four basic operations on data.
- **Project example:** `Complaint.findByIdAndUpdate(id, { status }, { new: true })` updates a status.
- **Source:** [DBMS § 5](DBMS.md#5-crud-operations-where-data-is-written-read-updated-deleted)
- **Follow-up:** "What does `{ new: true }` do?"
- **Follow-up answer:** It returns the document **after** the update instead of before.

### D6 🟡 Embedding vs referencing: where and why?

- **Direct answer:** `monthlyData` is embedded because it is always read with the user and stays small. Complaints reference users because they are separate records that can be anonymous.
- **Simple explanation:** Store inside vs store a link.
- **Project example:** `.populate("student", "name email studentId college roomNumber")` fetches the linked student.
- **Source:** `controllers/complaintController.js` line 78
- **Follow-up:** "Is `populate` a JOIN?"
- **Follow-up answer:** Not a server-side join. Mongoose runs a second query and merges the results in the application.

### D7 🟡 Is your data normalised?

- **Direct answer:** Partly denormalised. Root totals duplicate values that can be computed from `monthlyData`.
- **Simple explanation:** Storing the same fact twice speeds reads but risks inconsistency.
- **Project example:** The student list recalculates totals from `monthlyData` every time because the stored totals may be stale.
- **Source:** `authController.js` lines 189–218
- **Follow-up:** "What anomaly can happen?"
- **Follow-up answer:** An update anomaly: `addWasteData` updates root totals but its monthly change is lost.

### D8 🔴 Do you use transactions? What consistency problems exist?

- **Direct answer:** No transactions. Each `save()` is atomic for one document, but we read, modify in JavaScript and save, so two overlapping updates for the same student could lose one (lost update). Between Firebase and MongoDB we have eventual consistency with a time-based wait.
- **Simple explanation:** Two people editing the same record at once can overwrite each other.
- **Project example:** Two quick sessions both running logout sync on the same student.
- **Source:** `utils/syncLogout.js`; `authController.js` `markFineAsPaid`
- **Follow-up:** "How would you fix it?"
- **Follow-up answer:** Use atomic operators like `$inc`, or optimistic concurrency, or a transaction; and a session id so each disposal is applied once.

### D9 🔴 How would you make the analytics faster?

- **Direct answer:** Move the work into MongoDB with an aggregation pipeline and add indexes, instead of loading all students and looping in Node.js.
- **Simple explanation:** Let the database do the counting.
- **Project example:** Current code is O(6·n·m) in JavaScript.
- **Source:** `authController.js` `getMonthlyAnalytics` (lines 514–601)
- **Follow-up:** "Which stages?"
- **Follow-up answer:** `$match` students, `$unwind` `monthlyData`, `$match` last 6 months, `$group` by year/month with `$sum`, then `$sort`.

---

## 3. Operating Systems

### S1 🟢 How does your application handle asynchronous requests?

- **Direct answer:** With `async`/`await` on Node.js's event loop. While one request waits for MongoDB or Firebase, the same thread serves others.
- **Simple explanation:** Don't wait idle; come back when the data is ready.
- **Project example:** `const user = await User.findOne({ studentId });` in sync.
- **Source:** `utils/syncLogin.js` line 64
- **Follow-up:** "Does `await` create a new thread?"
- **Follow-up answer:** No. It pauses that function and lets the event loop run other work on the same thread.

### S2 🟢 What is the Node.js event loop?

- **Direct answer:** The mechanism that lets single-threaded JavaScript handle many I/O operations by running callbacks when their results are ready.
- **Simple explanation:** A to-do list the runtime keeps working through.
- **Project example:** `await wait(6000)` in logout sync does not freeze the server.
- **Source:** `utils/syncLogout.js` lines 17, 114–117
- **Follow-up:** "What would block it?"
- **Follow-up answer:** Long CPU work in JavaScript, like a huge loop. Network waits do not block it.

### S3 🟢 Process vs thread, in your project?

- **Direct answer:** Each server (backend, face server, two Vite dev servers) is a separate **process** with its own memory. Inside the backend, our JavaScript runs on **one main thread**.
- **Simple explanation:** A process is a running program; a thread is a path of execution inside it.
- **Project example:** Four Node.js processes on ports 5000, 5174, 5175 and 5173.
- **Source:** [Operating Systems § 1–2](OPERATING_SYSTEMS.md#1-processes)
- **Follow-up:** "Does Node.js use any other threads?"
- **Follow-up answer:** Internally yes: libuv has a thread pool for some file-system and crypto/DNS work, but our code does not create threads. Note that bcryptjs is pure JavaScript and runs on the main thread.

### S4 🟡 Blocking vs non-blocking in your system?

- **Direct answer:** The backend is non-blocking (timers and I/O through the event loop). The firmware is blocking: `delay(2000)`, `pulseIn` and `get_units(10)` stop the loop.
- **Simple explanation:** Blocking means "nothing else happens until this finishes".
- **Project example:** While the ESP8266 waits 2 seconds after moving the servo, it cannot check the sensor.
- **Source:** `Sem5_Edai2.ino` lines 138, 197, 199
- **Follow-up:** "How would you make the firmware non-blocking?"
- **Follow-up answer:** Use `millis()` timing and a state machine so each loop pass does a little work and returns quickly.

### S5 🟡 Do you have any concurrency bugs?

- **Direct answer:** Yes. The kiosk runs an async face scan with `setInterval` every ~66 ms, so a new scan can start before the previous one finishes, and after a match the Firebase writes and sync calls repeat.
- **Simple explanation:** Tasks overlapping when they should take turns.
- **Project example:** Many duplicate `/api/sync/login` calls during the 3-second countdown.
- **Source:** `react-face-auth-master/src/pages/Login.jsx` lines 142–299
- **Follow-up:** "How would you fix it?"
- **Follow-up answer:** Use a guard flag (skip if a scan is running) or a self-scheduling `setTimeout` after each scan, and clear the interval on the first match.

### S6 🟡 How does OS knowledge apply to the ESP8266?

- **Direct answer:** There is no general-purpose OS. One program runs `setup()` once and `loop()` forever; Wi-Fi runs in the background only when the sketch yields, so long blocking code is risky.
- **Simple explanation:** One program owns the chip.
- **Project example:** The Wi-Fi connect loop in `setup()` waits forever.
- **Source:** `Sem5_Edai2.ino` lines 58–64
- **Follow-up:** "What is a watchdog?"
- **Follow-up answer:** A hardware timer that resets the chip if the program stops responding.

### S7 🔴 How is memory handled for uploads and images?

- **Direct answer:** Uploads are buffered in RAM by multer (5 MB limit in the main backend, no limit in the face server); downloads are streamed with `pipe`, so large files are not loaded fully into memory.
- **Simple explanation:** Buffering holds everything; streaming passes pieces through.
- **Project example:** `stream.pipe(res)` in the image route.
- **Source:** `routes/authRoutes.js` lines 23–30; `routes/imageRoutes.js` line 33; `server/index.js` line 27
- **Follow-up:** "What's the risk in the face server?"
- **Follow-up answer:** Without a size limit, a very large upload could exhaust memory.

---

## 4. Computer Networks

### N1 🟢 How do the frontend and backend communicate?

- **Direct answer:** The React app sends HTTP requests with Axios to `/api/...` on its own dev server (5175); Vite proxies them to Express on port 5000, which returns JSON.
- **Simple explanation:** Client asks, server answers, through a middleman during development.
- **Project example:** `axios.get('/api/auth/analytics/monthly')` on the dashboard.
- **Source:** `edai2/frontend/vite.config.js`; `pages/Admin/Dashboard.jsx`
- **Follow-up:** "Why use a proxy?"
- **Follow-up answer:** The browser sees the same origin, so there is no CORS problem and no backend URL is hard-coded in the frontend.

### N2 🟢 How does the ESP8266 communicate with Firebase?

- **Direct answer:** It joins Wi-Fi, signs in to Firebase with e-mail and password, then repeatedly reads and writes values with the FirebaseESP8266 library over secure HTTP requests.
- **Simple explanation:** The device keeps asking the cloud "has anything changed?" and writes its results.
- **Project example:** `Firebase.getBool(firebaseData, "/lastDetected/check")` every loop.
- **Source:** `Sem5_Edai2.ino` lines 58–71, 185
- **Follow-up:** "Polling or push?"
- **Follow-up answer:** Polling in this sketch. The browser apps, by contrast, receive pushes through Firebase listeners.

### N3 🟢 TCP vs UDP: which do you use?

- **Direct answer:** Everything runs over TCP: HTTP, MongoDB and Firebase. Our code doesn't use UDP directly.
- **Simple explanation:** TCP is reliable and ordered; UDP is fast but unreliable.
- **Project example:** Losing a fine update would be wrong, so reliability matters.
- **Source:** [Computer Networks § 5](COMPUTER_NETWORKS.md#5-tcp-vs-udp)
- **Follow-up:** "Where would UDP fit?"
- **Follow-up answer:** Live video streaming or DNS lookups, where speed matters more than every packet.

### N4 🟢 What ports does your system use?

- **Direct answer:** 5000 main backend, 5175 main frontend, 5173 face kiosk, 5174 face server, 27017 MongoDB; Firebase over HTTPS (443).
- **Simple explanation:** The IP finds the machine; the port finds the program.
- **Project example:** `strictPort: true` makes Vite fail if 5175 is busy.
- **Source:** `server.js` line 52; `vite.config.js` line 9; `server/index.js` line 97
- **Follow-up:** "Why does the kiosk only work on the backend's computer?"
- **Follow-up answer:** It calls `http://localhost:5000`, and `localhost` always means "this computer".

### N5 🟡 HTTP vs HTTPS in your project?

- **Direct answer:** Local APIs use plain HTTP; Firebase traffic uses HTTPS/TLS through its libraries.
- **Simple explanation:** HTTPS encrypts; HTTP does not.
- **Project example:** The login request and JWT travel unencrypted on localhost.
- **Source:** [Computer Networks § 6](COMPUTER_NETWORKS.md#6-http-and-https)
- **Follow-up:** "Is that acceptable?"
- **Follow-up answer:** Only on a local machine. Deployment would need HTTPS everywhere.

### N6 🟡 What happens when the network disconnects?

- **Direct answer:** The device stops being able to read the lid flag or write results, and has no offline queue, so that disposal can be lost. Logout sync uses whatever Firebase has after its wait. The dashboard falls back to sample data on a failed request.
- **Simple explanation:** No retries or buffering are built in.
- **Project example:** Kiosk sync uses `.catch(() => null)` and continues silently.
- **Source:** `Login.jsx` line 258; `Dashboard.jsx`; `Sem5_Edai2.ino`
- **Follow-up:** "How would you make it robust?"
- **Follow-up answer:** Request timeouts, retries with back-off, an offline buffer on the device and visible error messages.

### N7 🟡 What is CORS and why does your kiosk need it?

- **Direct answer:** A browser rule that blocks cross-origin requests unless the server allows them. The kiosk (5173) calls the backend (5000) directly, which is cross-origin, and the backend allows it with `cors()`.
- **Simple explanation:** The server must say "I accept requests from that site".
- **Project example:** `app.use(cors());`
- **Source:** `edai2/Backend/server.js` line 30
- **Follow-up:** "Is `cors()` with no options safe?"
- **Follow-up answer:** It allows every origin. In production I would list only the trusted origins.

### N8 🔴 How are requests authenticated over the network?

- **Direct answer:** Browser → backend uses a JWT in the `Authorization: Bearer` header on protected routes. The ESP8266 signs in to Firebase; the backend uses a service account. The browser apps don't sign in to Firebase, and kiosk sync calls have no authentication.
- **Simple explanation:** Each request must carry proof of who sent it.
- **Project example:** `protect` reads `req.headers.authorization`.
- **Source:** `middleware/authMiddleware.js`
- **Follow-up:** "Can a stolen token be used?"
- **Follow-up answer:** Yes, until it expires (1 day by default). HTTPS, short expiry and HTTP-only cookies reduce that risk.

---

## 5. DSA

### A1 🟢 Which data structures did you use?

- **Direct answer:** Mainly arrays (monthly data, student lists) and JavaScript objects used as hash maps (student ID → details). No custom stacks, queues, sets or graphs.
- **Simple explanation:** Lists and dictionaries were enough.
- **Project example:** `labelToAccount[best.label]` finds the matched student in O(1).
- **Source:** `react-face-auth-master/src/pages/Login.jsx` line 170
- **Follow-up:** "Why not a `Map`?"
- **Follow-up answer:** A plain object is enough for string keys. A `Map` would be better for frequent insertions/deletions or non-string keys.

### A2 🟢 What searching do you do?

- **Direct answer:** Linear search with `Array.find` to locate the current month in `monthlyData`, O(m).
- **Simple explanation:** Check each item until you find the right one.
- **Project example:** `mongoMonthlyData.find(md => md.year === currentYear && md.month === currentMonth)`.
- **Source:** `utils/syncLogin.js` line 72
- **Follow-up:** "Why not binary search?"
- **Follow-up answer:** The array is tiny (one entry per month) and not guaranteed sorted, so linear search is simpler and fast enough.

### A3 🟡 What are the time and space complexities of your important operations?

- **Direct answer:** Month lookup O(m); totals O(m); student list O(n·m); analytics O(n·m + k log k); top-5 sort O(k log k); face match O(L) per face per frame.
- **Simple explanation:** How the work grows as data grows.
- **Project example:** See the complexity table.
- **Source:** [DSA § 4](DSA.md#4-complexity-summary)
- **Follow-up:** "Which one worries you most?"
- **Follow-up answer:** Analytics, because it loads all students into Node.js; and face matching, because the gallery is rebuilt in the browser.

### A4 🟡 Where do you sort, and could it be better?

- **Direct answer:** Top wasters per month are sorted by waste descending and the first five taken, O(k log k). A size-5 heap would be O(k log 5).
- **Simple explanation:** You don't need a full sort to find the top five.
- **Project example:** `topStudents.sort((a, b) => b.waste - a.waste)`.
- **Source:** `authController.js` line 571
- **Follow-up:** "Where else is sorting done?"
- **Follow-up answer:** MongoDB sorts complaints by `createdAt` descending on the server.

### A5 🔴 What algorithm does face matching use?

- **Direct answer:** 1-nearest-neighbour search with Euclidean distance over 128-dimensional face descriptors, rejecting matches at distance 0.6 or more. It is implemented by face-api.js's `FaceMatcher`.
- **Simple explanation:** Find the registered face whose numbers are closest.
- **Project example:** `faceMatcher.findBestMatch(d.descriptor)`.
- **Source:** `Login.jsx` lines 152–155
- **Follow-up:** "How would it scale to 10,000 students?"
- **Follow-up answer:** Precompute and store descriptors on the server and use an approximate nearest-neighbour index instead of comparing with every face.

---

## 6. Software Engineering

### E1 🟢 What is the difference between authentication and authorization?

- **Direct answer:** Authentication checks who you are (login, JWT); authorization checks what you may do (admin vs student).
- **Simple explanation:** ID card vs permission slip.
- **Project example:** `protect` authenticates; the complaint handlers check `req.user.role === "admin"` (authorization).
- **Source:** `middleware/authMiddleware.js`; `controllers/complaintController.js` lines 64, 90
- **Follow-up:** "Is authorization complete?"
- **Follow-up answer:** No. Several admin routes don't check it yet; that is the first fix on our list.

### E2 🟢 How do you prevent unauthorized access?

- **Direct answer:** Currently with JWT checks on some routes and client-side route guards. That is not enough. Server-side role checks must be added to every admin route, public sign-up must not accept a role, and Firebase rules must be locked.
- **Simple explanation:** The server, not the browser, must enforce permissions.
- **Project example:** `ProtectedRoute` hides pages, but the API must also refuse.
- **Source:** [Security Policy](../../SECURITY.md); [API Documentation](../api/API_DOCUMENTATION.md)
- **Follow-up:** "How would you implement it?"
- **Follow-up answer:** An `adminOnly` middleware after `protect` that returns 403 unless `req.user.role === 'admin'`, applied to all admin routes.

### E3 🟢 How is your project modular?

- **Direct answer:** Five separate programs, and inside the backend, separate routes, middleware, controllers, models, utils and config.
- **Simple explanation:** Each part has one job.
- **Project example:** Routes only map URLs; controllers hold logic.
- **Source:** `edai2/Backend/`
- **Follow-up:** "Any weak spots?"
- **Follow-up answer:** One large controller and duplicated Firebase initialisation.

### E4 🟡 How do you handle errors?

- **Direct answer:** `try/catch` in controllers with JSON error responses, fail-fast exit on database connection failure, and result objects from sync functions. Some failures are silent, which I would change.
- **Simple explanation:** Catch problems, report clearly, don't hide them.
- **Project example:** Sync returns `{ success: false, error }` → HTTP 400.
- **Source:** `controllers/syncController.js`
- **Follow-up:** "Give an example of a silent failure."
- **Follow-up answer:** The dashboard shows sample data if analytics fails, and the kiosk skips photos with no detectable face without telling the admin.

### E5 🟡 How did you test the project?

- **Direct answer:** There are no automated tests in the repository; we have a documented manual checklist and a few manual scripts. (Then describe only demonstrations you personally performed.)
- **Simple explanation:** Honest status plus a plan.
- **Project example:** `scripts/testSync.js` prints results but has no assertions and writes to live data.
- **Source:** [Testing](../guides/TESTING.md)
- **Follow-up:** "What tests would you add first?"
- **Follow-up answer:** API tests with Supertest and an in-memory MongoDB for login, mark-paid and authorization.

### E6 🟡 How do you manage configuration?

- **Direct answer:** Environment variables loaded with `dotenv`, with a `.env.example` template and `.env` in `.gitignore`. Some values are still hard-coded (firmware, kiosk URLs).
- **Simple explanation:** Keep settings and secrets outside the code.
- **Project example:** `process.env.MONGO_URI`, `process.env.JWT_SECRET`.
- **Source:** `edai2/Backend/.env.example`; `config/db.js`
- **Follow-up:** "Any configuration mistakes?"
- **Follow-up answer:** The old README used `MONGODB_URI` while the code reads `MONGO_URI`; and the separate Firebase fields in `.env.example` don't work for sync.

### E7 🔴 What was the hardest integration problem, technically?

- **Direct answer:** Timing between the device and the backend at logout. The backend must read the waste only after the ESP8266 has closed the lid, weighed and written to Firebase. The code uses a 6-second wait plus polling.
- **Simple explanation:** Two independent systems must agree on "done".
- **Project example:** `SYNC_LOGOUT_DELAY_MS`, `SYNC_LOGOUT_MAX_ATTEMPTS`.
- **Source:** `utils/syncLogout.js` lines 112–155
- **Follow-up:** "Better design?"
- **Follow-up answer:** The device writes an explicit status or session id when measurement is complete, and the backend listens for that instead of guessing a delay.

---

More technology-specific questions: [Technical Questions](../interview/TECHNICAL_QUESTIONS.md).
