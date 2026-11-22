# Technical Interview Questions

> **Related documents:** [Interview Preparation](INTERVIEW_PREPARATION.md) · [Viva Preparation](VIVA_PREPARATION.md) · [Learning Path](../learning/README.md) · [Technology Why and Why Not](TECHNOLOGY_WHY_AND_WHY_NOT.md) · [Core-Subject Interview Questions](../core-subjects/CORE_SUBJECT_INTERVIEW_QUESTIONS.md) (OOPS, DBMS, OS, CN, DSA, SE)

**80 questions:** 30 basic, 30 intermediate, 20 advanced. Each answer has a simple explanation, technical detail, a project example and likely follow-ups.

## Contents

- [Basic (B1–B30)](#basic-questions)
- [Intermediate (I1–I30)](#intermediate-questions)
- [Advanced (A1–A20)](#advanced-questions)

---

## Basic Questions

### B1. What is IoT?

**Answer:** Connecting physical things to the internet so they can sense, act and share data.
**Technical:** Perception (sensors/actuators) → network → cloud → application layers.
**In our project:** The bin senses weight and presence, uses Wi-Fi, shares data through Firebase, and the web portal shows it.
**Follow-ups:** What are IoT layers? What are IoT security risks?

### B2. What is a microcontroller?

**Answer:** A small computer on one chip that runs one program continuously.
**Technical:** CPU, memory and input/output pins in a single chip, low power, no operating system needed.
**In our project:** The ESP8266 runs `Sem5_Edai2.ino`.
**Follow-ups:** Microcontroller vs microprocessor?

### B3. Why ESP8266?

**Answer:** It is cheap and has built-in Wi-Fi.
**Technical:** 32-bit microcontroller with an integrated Wi-Fi stack and Arduino core support.
**In our project:** One board reads the load cell and ultrasonic sensor, drives the servo and LEDs and talks to Firebase.
**Follow-ups:** Why not ESP32 or Arduino Uno?

### B4. What is the difference between a sensor and an actuator?

**Answer:** A sensor measures; an actuator acts.
**In our project:** Sensors: load cell, ultrasonic. Actuators: servo, LEDs.
**Follow-ups:** Is an LED an actuator? (Yes, it produces an output in the real world.)

### B5. What do `setup()` and `loop()` do in Arduino?

**Answer:** `setup()` runs once at power-on; `loop()` runs forever.
**In our project:** `setup()` connects Wi-Fi and calibrates the scale; `loop()` checks the hand sensor and the lid flag.
**Follow-ups:** How do you run something every N seconds without `delay()`? (`millis()`.)

### B6. What is a load cell?

**Answer:** A metal sensor that converts force (weight) into a small electrical signal.
**Technical:** Strain gauges in a Wheatstone bridge change resistance when the metal bends.
**In our project:** It weighs the bin before and after disposal.
**Follow-ups:** What is a Wheatstone bridge?

### B7. Why is the HX711 needed?

**Answer:** The load-cell signal is too small for the ESP8266 to read directly.
**Technical:** HX711 is a 24-bit ADC with a programmable gain amplifier and a two-wire interface.
**In our project:** DOUT on D2, SCK on D1.
**Follow-ups:** What is an ADC?

### B8. What is tare?

**Answer:** Setting the current reading as zero.
**In our project:** `scale.tare()` runs once in `setup()`, so the bin must be empty at power-on.
**Follow-ups:** What happens if the bin is not empty at start-up?

### B9. How does an ultrasonic sensor measure distance?

**Answer:** It times how long a sound pulse takes to bounce back.
**Technical:** distance = time × 0.0343 cm/µs ÷ 2.
**In our project:** Distance below 10 cm toggles `/solve`.
**Follow-ups:** Why divide by 2?

### B10. What is a servo motor?

**Answer:** A motor you can command to a specific angle.
**Technical:** Controlled with PWM pulses; the `Servo` library generates them.
**In our project:** 0° when `check` is true, 180° when false.
**Follow-ups:** What is PWM?

### B11. What do the LEDs indicate?

**Answer:** Green = student recognised/lid opening; orange = session flag turned on; red = session flag turned off.
**In our project:** Pins D8, D4, D3.
**Follow-ups:** Why are D3, D4, D8 special on ESP8266? (Boot-mode pins.)

### B12. What is Firebase Realtime Database?

**Answer:** A cloud database that stores JSON and instantly notifies listeners of changes.
**In our project:** Coordinates the bin, kiosk, portal and backend.
**Follow-ups:** Firebase vs MongoDB?

### B13. What is MongoDB?

**Answer:** A NoSQL document database storing JSON-like documents.
**In our project:** Stores users with monthly waste/fines, complaints and photos.
**Follow-ups:** What is a collection?

### B14. What is Node.js?

**Answer:** A runtime to run JavaScript on servers.
**In our project:** Runs the main backend and the face server.
**Follow-ups:** What is the event loop?

### B15. What is Express?

**Answer:** A lightweight Node.js framework for web servers and APIs.
**In our project:** Defines routes like `POST /api/auth/login`.
**Follow-ups:** What is middleware?

### B16. What is React?

**Answer:** A JavaScript library for building UIs from components.
**In our project:** Admin/student portal (React 19) and face kiosk (React 18).
**Follow-ups:** What is JSX?

### B17. What is a REST API?

**Answer:** A set of URLs that clients call with HTTP methods to work with data.
**In our project:** `/api/auth/*`, `/api/complaints/*`, `/api/sync/*`.
**Follow-ups:** Is REST stateless?

### B18. What HTTP methods do you use?

**Answer:** GET, POST, PUT, PATCH, DELETE.
**In our project:** `DELETE /api/auth/students/:id`, `PATCH /api/complaints/:id/status`.
**Follow-ups:** PUT vs PATCH?

### B19. What is JSON?

**Answer:** A text format for data using key–value pairs and arrays.
**In our project:** API bodies and the whole Firebase tree.
**Follow-ups:** JSON vs XML?

### B20. What is a JWT?

**Answer:** A signed token that proves who you are.
**In our project:** Contains `{ id, role }`, sent as `Authorization: Bearer <token>`.
**Follow-ups:** Can a JWT be read by anyone? (Yes, the payload is only encoded.)

### B21. What is password hashing?

**Answer:** Turning a password into a one-way code so it cannot be read back.
**In our project:** bcrypt with cost factor 10.
**Follow-ups:** Hashing vs encryption?

### B22. What is face detection vs face recognition?

**Answer:** Detection finds a face; recognition identifies whose face it is.
**In our project:** SSD MobileNet detects; the recognition net creates a 128-number descriptor that is matched.
**Follow-ups:** What is a descriptor?

### B23. What is face-api.js?

**Answer:** A JavaScript library for face detection and recognition in the browser.
**In our project:** Version 0.22.2 in the kiosk.
**Follow-ups:** What does it run on? (TensorFlow.js.)

### B24. What is Vite?

**Answer:** A fast dev server and build tool for front-end apps.
**In our project:** Runs the portal on port 5175 and proxies `/api` to the backend.
**Follow-ups:** What is a proxy?

### B25. What is Tailwind CSS?

**Answer:** A CSS framework of small utility classes.
**In our project:** All page styling.
**Follow-ups:** Tailwind vs Bootstrap?

### B26. What is CORS?

**Answer:** A browser rule that blocks calls to another origin unless the server allows it.
**In our project:** The backend enables CORS for all origins (`app.use(cors())`).
**Follow-ups:** Is allowing all origins safe? (Not for production.)

### B27. What is an environment variable?

**Answer:** A configuration value kept outside the code.
**In our project:** `MONGO_URI`, `JWT_SECRET`, `FIREBASE_SERVICE_ACCOUNT` in `.env`.
**Follow-ups:** Why not hard-code them?

### B28. What is GridFS?

**Answer:** MongoDB's way to store files in chunks.
**In our project:** Student photos in the `images` bucket.
**Follow-ups:** Why not store photos on disk?

### B29. What is a threshold in your project?

**Answer:** The waste limit per disposal, set by the admin, above which a fine is added.
**In our project:** Stored at Firebase `/Threshold/value`.
**Follow-ups:** Is it per disposal or per month? (Per disposal.)

### B30. What is the main purpose of your project?

**Answer:** To measure each student's food waste automatically and encourage less waste with fines and feedback.
**Follow-ups:** Who benefits?

---

## Intermediate Questions

### I1. Explain the complete flow of one disposal.

**Answer:** Hand → `/solve` true → kiosk recognises face → `check` true → lid opens, weigh before → log out → `check` false → lid closes, weigh after → fine if over threshold → backend copies to MongoDB.
**In our project:** 15 steps in [Data Flow](../architecture/DATA_FLOW.md).
**Follow-ups:** What triggers the camera?

### I2. Why do you use both Firebase and MongoDB?

**Answer:** Firebase for live coordination; MongoDB for permanent records and analytics.
**Technical:** The device has a simple Firebase library and receives updates by polling; the portal needs structured queries.
**Follow-ups:** What is the cost? (Two databases and synchronisation.)

### I3. What are `solve` and `check`?

**Answer:** Two Firebase flags. `solve` starts/ends a session (set by the device); `check` opens/closes the lid (set by the kiosk).
**Follow-ups:** Why not one flag?

### I4. Where is the fine calculated?

**Answer:** On the ESP8266.
**Technical:** `(measuredWeight − threshold) × 10`, only if above threshold, added to `month/finesPending`.
**In our project:** Two other versions exist but are inactive/unused ([details](../technical/WASTE_AND_FINE_LOGIC.md)).
**Follow-ups:** Is that a good design?

### I5. How is waste measured?

**Answer:** Weight after minus weight before.
**Technical:** `abs(abs(final) − abs(initial))`, each an average of 10 readings.
**Follow-ups:** What if someone removes something? (It is counted as waste.)

### I6. What happens in login sync?

**Answer:** The backend copies the student's MongoDB totals and current month into Firebase `/lastDetected`.
**Technical:** Uses `update()` so it does not change `check`.
**Follow-ups:** Why is it needed? (So the device adds to the right totals.)

### I7. What happens in logout sync?

**Answer:** The backend waits, reads the month values from Firebase, saves them in MongoDB and recalculates totals.
**Technical:** 6 000 ms delay + up to 5 polls of 1 000 ms.
**Follow-ups:** What if the device is slower?

### I8. How does the `protect` middleware work?

**Answer:** It reads the Bearer token, verifies it with `JWT_SECRET` and sets `req.user`.
**Follow-ups:** Does it check roles? (No; roles are checked only in the complaint admin handlers.)

### I9. How does login work end to end?

**Answer:** E-mail + password → bcrypt compare → JWT → stored in `localStorage` → profile loaded → route by role.
**Follow-ups:** Where is the token stored and why is that risky?

### I10. What is `ProtectedRoute`?

**Answer:** A React component that redirects users who are not logged in or have the wrong role.
**Technical:** Client-side only; the API must still enforce access.
**Follow-ups:** Can a user bypass it? (They can call the API directly.)

### I11. How is a student registered?

**Answer:** Admin submits a multipart form with a photo; backend hashes the password, stores the photo in GridFS and creates the user.
**Follow-ups:** What is multer?

### I12. How does the kiosk know whose face it sees?

**Answer:** It compares the live face descriptor with descriptors from all registered photos and picks the closest under 0.6.
**Technical:** Label = `metadata.userId` = `studentId`.
**Follow-ups:** What if two students look similar?

### I13. What models does face-api.js load?

**Answer:** SSD MobileNet v1 (detection), 68-point landmarks, face recognition net.
**Follow-ups:** Why are other model files present? (From the template; unused.)

### I14. What is Euclidean distance?

**Answer:** The straight-line distance between two points; here between two 128-number vectors.
**Follow-ups:** Why 0.6? (face-api.js default.)

### I15. How is the monthly data structured?

**Answer:** An array `monthlyData` inside each user, one entry per year/month with waste, fines and score.
**Follow-ups:** Why embed instead of a separate collection?

### I16. How does "mark as paid" work?

**Answer:** All pending fines from all months move into this month's `finesCollected`, and pending becomes 0 everywhere.
**Follow-ups:** Is that accurate accounting? (It simplifies history.)

### I17. How are analytics calculated?

**Answer:** For the last 6 months, the backend sums waste and collected fines across students and lists the top 5 wasters.
**In our project:** `getMonthlyAnalytics`.
**Follow-ups:** Could MongoDB aggregation do this? (Yes, more efficiently.)

### I18. What does the Vite proxy do?

**Answer:** Forwards `/api` requests from the frontend dev server to the backend.
**Follow-ups:** What happens in production? (Needs a real server or reverse proxy.)

### I19. How do complaints work?

**Answer:** Public and student forms create complaints; admins filter them and update status.
**Technical:** Admin routes check `req.user.role === "admin"`.
**Follow-ups:** How is anonymity handled? (`student` saved as null.)

### I20. How does the device communicate with Firebase?

**Answer:** Through the FirebaseESP8266 library over Wi-Fi, using `getBool`, `setFloat` etc.
**Follow-ups:** Polling or listening? (Polling every loop.)

### I21. Why edge-triggered handling of `check`?

**Answer:** To act once when the value changes, not every loop.
**In our project:** `if (check != lastCheck)`.
**Follow-ups:** What would happen without it?

### I22. What happens if the analytics API fails?

**Answer:** The dashboard shows built-in sample data.
**Follow-ups:** Why is that a problem? (Admin may trust fake data.)

### I23. What is `populate()` used for?

**Answer:** To include the student's details in each complaint.
**Follow-ups:** What is a reference vs embedding?

### I24. How do you handle file upload limits?

**Answer:** multer in the main backend allows images only, up to 5 MB.
**Follow-ups:** Does the face server limit uploads? (No.)

### I25. How does the threshold reach the device?

**Answer:** Admin page writes Firebase `/Threshold/value`; the device reads it after each disposal.
**Follow-ups:** What default does each part use?

### I26. What happens when the student waves again during a session?

**Answer:** `/solve` toggles to false; the kiosk logs out, calls logout sync and returns home.
**Follow-ups:** Is that intended? (It is the observed behaviour.)

### I27. What is the face server for?

**Answer:** To list and serve registered photos to the kiosk.
**Technical:** Express + GridFS on port 5174.
**Follow-ups:** Why not use the main backend? (Inherited structure; could be merged.)

### I28. How does the backend start the waste processor?

**Answer:** After `app.listen`, it initialises Firebase Admin and attaches a listener to `/lastDetected/month/weight`.
**Follow-ups:** Why does it never run? (The device never writes that path.)

### I29. How are root totals kept consistent?

**Answer:** They are recalculated from `monthlyData` at logout sync and by the aggregate endpoint; list APIs also recompute on the fly.
**Follow-ups:** Why keep root fields at all? (Legacy/back-compat.)

### I30. What did you use for icons and styling?

**Answer:** Tailwind for styling, react-icons for icons. Some Remix Icon classes are used but the font is not loaded.
**Follow-ups:** How would you fix it?

---

## Advanced Questions

### A1. What race conditions exist in your system?

**Answer:** Logout sync may read Firebase before the device has written; repeated kiosk requests; overlapping sessions on one node.
**Fix:** Device acknowledgement flag, session ids, stopping the scan loop on the first match.
**Follow-ups:** How would you test for races?

### A2. How would you redesign for multiple bins?

**Answer:** One session node per device (`/devices/{binId}/session`), device id in every write, kiosk bound to a bin.
**Follow-ups:** How does the backend know which bin finished?

### A3. Where should the fine be calculated, and why?

**Answer:** In the backend, as a single source of truth that is easy to change and test.
**Trade-off:** The device must reliably send raw weights.
**Follow-ups:** What if the backend is offline?

### A4. How secure is the current system?

**Answer:** It is a prototype: some routes intended for admins lack server-side authorization, Firebase rules are unverified, tokens are in `localStorage`, CORS is open.
**First fix:** Authorization middleware on every admin route; Firebase rules.
**Follow-ups:** How do you prioritise security fixes?

### A5. Authentication vs authorization in your code?

**Answer:** `protect` authenticates (valid token); authorization (admin role) is checked only in two complaint handlers.
**Follow-ups:** How would you write an `adminOnly` middleware?

### A6. How would you prevent face spoofing?

**Answer:** Liveness checks (blink, head movement), depth/IR camera, or challenge–response.
**Follow-ups:** Trade-off with speed?

### A7. How would face recognition scale to 1 000+ students?

**Answer:** Compute descriptors once at registration, store them in the database, load or search them server-side (vector index).
**Follow-ups:** What is the complexity of linear matching? (O(n) per frame.)

### A8. What happens if Wi-Fi drops during a session?

**Answer:** The device cannot read `check` or write results; logout sync uses whatever it last read; the session data can be lost.
**Fix:** Offline queue on device, session ids, reconciliation.
**Follow-ups:** How would you detect lost sessions?

### A9. Explain the stray-semicolon bug.

**Answer:** `if (getFloat(...));` ends the `if` immediately, so the following block always runs, even if the read failed.
**Effect:** Possible stale waste total or threshold.
**Follow-ups:** How would a compiler warning or linter help?

### A10. Why does no echo cause a false trigger?

**Answer:** `pulseIn` returns 0 on timeout; 0 cm < 10 cm counts as a hand.
**Fix:** Pass a timeout and ignore 0; require several consecutive readings.

### A11. How would you make the firmware non-blocking?

**Answer:** Replace `delay()` with `millis()`-based state machine states (IDLE, OPENING, OPEN, CLOSING, MEASURING).
**Benefit:** Device stays responsive and can handle Wi-Fi reconnection.

### A12. How would you design Firebase security rules here?

**Answer:** Device account may write only its own session paths; browsers must sign in; only admins can write `/Threshold`; validate data types with `.validate`.
**Follow-ups:** How would the kiosk authenticate?

### A13. What is idempotency and where does it matter here?

**Answer:** Repeating a request has the same effect as once. Sync calls are repeated by the kiosk; additions of waste must not be repeated.
**Fix:** Session ids and "already processed" checks.

### A14. How would you test this system automatically?

**Answer:** Unit tests for sync helpers, API tests with an in-memory MongoDB, mocked Firebase Admin, frontend component tests, and the firmware's calculation extracted into a testable function.
**Follow-ups:** How would you test hardware in CI? (Simulation or hardware-in-the-loop.)

### A15. What are the trade-offs of browser-side ML?

**Answer:** No server cost and privacy of live video stays local, but slow start-up, device-dependent speed and no central control of models.

### A16. How would you deploy this system?

**Answer:** Containerise the backend and face server, serve frontends as static builds behind HTTPS, use hosted MongoDB, move hard-coded URLs to environment config, lock Firebase rules.

### A17. How would you improve the data model?

**Answer:** Unique index on `studentId`; separate `disposals` collection (one document per disposal) for auditability; compute monthly totals by aggregation.

### A18. Why is the inactive waste processor risky?

**Answer:** If `month.weight` ever becomes non-zero, it would add waste and fine a second time and overwrite MongoDB monthly data.
**Fix:** Remove it or make it the single fine engine.

### A19. How would you handle calibration properly?

**Answer:** Calibration mode with a known weight, store the factor in flash or Firebase, periodic re-tare when the lid is closed and the bin is idle.

### A20. If you had one more month, what would you build?

**Answer:** (1) Security fixes, (2) session model with device acknowledgement, (3) backend-owned fine logic, (4) automated tests, (5) liveness detection.
**Follow-ups:** Why that order?
