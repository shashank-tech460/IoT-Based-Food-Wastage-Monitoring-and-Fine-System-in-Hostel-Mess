# Viva Preparation

> **Related documents:** [Project Explanation](PROJECT_EXPLANATION.md) · [Technical Questions](TECHNICAL_QUESTIONS.md) · [Challenges and Solutions](CHALLENGES_AND_SOLUTIONS.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md) · [Core Subjects Map](../core-subjects/README.md)

**30 project-specific viva questions**, the kind examiners ask while looking at your code or demo.

---

## 1. Project and Objectives

### V1. What problem does your project solve?

**Answer:** It measures food waste per student in a hostel mess and applies a fine above a limit, so waste becomes visible and accountable.
**Follow-ups:** How did you decide on fines rather than rewards?

### V2. What are the objectives?

**Answer:** Measure waste per disposal, identify the student, apply a threshold-based fine, store monthly records, and provide admin and student dashboards.
**Reference:** [Project Overview](../overview/PROJECT_OVERVIEW.md#3-objectives)

### V3. What is the scope, and what is out of scope?

**Answer:** In scope: weighing, face identification, fines, sync, portals. Out of scope: online payment, real e-mail notifications, multiple bins, deployment.
**Follow-ups:** Why is payment not integrated?

### V4. Why the name "Smart Sentinel"?

**Answer:** A sentinel watches and guards. The system watches the bin and records waste.

## 2. Hardware

### V5. Show the pin connections.

**Answer:** HX711 DOUT D2, SCK D1; ultrasonic TRIG D6, ECHO D7; servo D5; LEDs green D8, orange D4, red D3.
**Reference:** [Hardware](../hardware/HARDWARE_DOCUMENTATION.md#3-pin-mapping)

### V6. Why is the calibration factor −236?

**Answer:** It was set by testing (the code comment calls it "testing value"). A negative factor simply flips the sign of the converted readings; the exact reason for the sign in this build is not documented.
**Follow-ups:** How would you recalibrate? (Known weight, adjust until the reading matches.)

### V7. What unit is the weight in?

**Answer:** It is not confirmed. The admin page labels the threshold in grams, the student page shows kg. Confirming it needs a test with a known weight.
**Follow-ups:** Which would you choose? Why?

### V8. When does the bin weigh?

**Answer:** 2 seconds after the lid opens (before) and 2 seconds after it closes (after), each averaged over 10 readings.

### V9. What triggers a session?

**Answer:** A hand closer than 10 cm to the ultrasonic sensor toggles Firebase `/solve`.
**Follow-ups:** What if nothing is in front of the sensor? (A no-echo reading can falsely trigger; known bug.)

### V10. What do the LEDs mean?

**Answer:** Green: recognised/lid opening. Orange: `/solve` became true. Red: `/solve` became false.

## 3. Software Architecture

### V11. Draw your architecture.

**Answer:** Five programs (firmware, face kiosk, face server, main backend, main frontend) coordinated by Firebase; MongoDB as permanent store.
**Reference:** [Architecture diagram](../diagrams/png/01-system-architecture.png)

### V12. Why five separate programs?

**Answer:** Each has a different job and technology; the kiosk came from an open-source template with its own server.
**Follow-ups:** Would you merge any? (Face server into the main backend.)

### V13. Which ports do they use?

**Answer:** Backend 5000, portal 5175, kiosk 5173, face server 5174.

### V14. Does the ESP8266 call your Node.js backend?

**Answer:** No. It only talks to Firebase.

### V15. Explain login sync and logout sync.

**Answer:** Login sync copies MongoDB → Firebase when the face is recognised; logout sync copies Firebase → MongoDB after the device finishes.
**Reference:** [Data Flow](../architecture/DATA_FLOW.md#4-login-sync-mongodb--firebase)

## 4. Fine Logic

### V16. Show the fine formula in the code.

**Answer:** `Sem5_Edai2.ino` line 244: `float finalPending = (measuredWeight - threshold) * 10;` applied only if `measuredWeight > threshold`.

### V17. Calculate a fine for threshold 100 and waste 150.

**Answer:** (150 − 100) × 10 = 500, added to pending fines. For waste 80: no fine.

### V18. Why are there other fine formulas in the code?

**Answer:** The backend processor (same formula) listens to a path the device never writes, so it is inactive; the frontend function (× 0.1, cumulative) is never called. Only the firmware formula is active.
**Reference:** [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md)

### V19. Is the threshold per disposal or per month?

**Answer:** Per disposal.

### V20. How is a fine paid?

**Answer:** Outside the system; the admin presses "Mark as Paid", which moves pending fines into collected fines.

## 5. Face Recognition

### V21. Which face recognition method did you use?

**Answer:** face-api.js in the browser: SSD MobileNet v1 detection, 68 landmarks, 128-D descriptors, Euclidean distance with 0.6 threshold.

### V22. Where did the face kiosk code come from?

**Answer:** It is based on the MIT-licensed open-source project BilalGumus/react-face-auth. The face server, Firebase integration and backend sync were added for this project. The original license is kept.
**Follow-ups:** What does the MIT license require? (Keep the copyright and license notice.)

### V23. How many photos per student, and why does it matter?

**Answer:** One. Fewer reference images means lower accuracy in different lighting or angles.

### V24. Can a photo fool the system?

**Answer:** Yes, there is no liveness detection. Adding one is future work.

### V25. Do students log into the portal with their face?

**Answer:** No. Face recognition is used at the bin; the portal uses e-mail and password.

## 6. Database and Security

### V26. Show the User schema.

**Answer:** Name, e-mail (unique), password hash, role, studentId, college, room, photo id, totals, and the `monthlyData` array.
**Reference:** [Database Design](../database/DATABASE_DESIGN.md#11-collection-users)

### V27. How are passwords stored?

**Answer:** As bcrypt hashes with cost factor 10. Old plaintext sample passwords are upgraded on first login, a path that should be removed.

### V28. What are the security limitations?

**Answer:** Some admin and kiosk routes do not enforce server-side authorization yet, Firebase rules are unverified, and CORS is open. These are documented and are the first planned fixes.
**Reference:** [Security Policy](../../SECURITY.md)

## 7. Testing and Future Work

### V29. How did you test the project?

**Answer:** There are no automated tests in the repository. The documentation provides a manual test checklist. Be ready to describe the demonstrations you personally performed; do not claim results you cannot show.
**Reference:** [Testing](../guides/TESTING.md)

### V30. What are your future improvements?

**Answer:** Secure APIs and Firebase rules; device acknowledgement instead of a fixed wait; one backend fine engine; multi-bin sessions; liveness detection; real notifications and payments; automated tests.
**Reference:** [Future Scope](../project/FUTURE_SCOPE.md)

---

## Demo Checklist (before the viva)

| Item | Check |
|---|---|
| All four Node programs running on the expected ports | ☐ |
| At least one test student registered with a clear photo (no real personal data needed) | ☐ |
| Threshold set on the admin page | ☐ |
| Firebase console open to show `/solve`, `/lastDetected`, `/Threshold` live | ☐ |
| Bin powered on **empty** (for tare) | ☐ |
| Serial monitor open at 115200 baud | ☐ |
| Architecture diagram ready to show | ☐ |
