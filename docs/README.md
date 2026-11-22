# Smart Sentinel Documentation

> **Back to:** [Project README](../README.md)

This folder contains the complete technical documentation, learning material and interview preparation for **Smart Sentinel: IoT-Based Food Wastage Monitoring and Fine System in Hostel Mess**.

---

## 1. Suggested Reading Paths

| Goal | Read in this order | Time |
|---|---|---|
| **Understand the project in 10 minutes** | [Project Overview](overview/PROJECT_OVERVIEW.md) → [Architecture](architecture/ARCHITECTURE.md) → [Data Flow](architecture/DATA_FLOW.md) §3 | 10 min |
| **Run the project** | [Setup Guide](guides/SETUP_GUIDE.md) → [Firmware](hardware/FIRMWARE.md) → [Troubleshooting](guides/TROUBLESHOOTING.md) | 1 h |
| **Learn the technologies from zero** | [Learning Path](learning/README.md) (guides 01 → 13) | 1 week |
| **Prepare for a viva or interview** | [Project Explanation](interview/PROJECT_EXPLANATION.md) → [Viva Preparation](interview/VIVA_PREPARATION.md) → [Technical Questions](interview/TECHNICAL_QUESTIONS.md) | 2–3 days |
| **Answer core-subject questions (OOPS, DBMS, OS, CN, DSA, SE)** | [Core Subjects Map](core-subjects/README.md) → [Core-Subject Interview Questions](core-subjects/CORE_SUBJECT_INTERVIEW_QUESTIONS.md) | 1–2 days |

## 2. All Documents

### Overview

| Document | Purpose |
|---|---|
| [Project Overview](overview/PROJECT_OVERVIEW.md) | Problem, objectives, users, scope, project status |
| [Features](overview/FEATURES.md) | Every feature with an honest status label |

### Architecture

| Document | Purpose |
|---|---|
| [Architecture](architecture/ARCHITECTURE.md) | Five programs, Firebase as the integration bus, communication matrix, design trade-offs |
| [Data Flow](architecture/DATA_FLOW.md) | Registration, threshold, the 15-step disposal session, sync, payment, complaints |
| [Tech Stack](architecture/TECH_STACK.md) | Verified technologies and locked versions; unused dependencies |

### Hardware

| Document | Purpose |
|---|---|
| [Hardware Documentation](hardware/HARDWARE_DOCUMENTATION.md) | Components, pin mapping, how each part works, missing hardware information |
| [Firmware](hardware/FIRMWARE.md) | `setup()` and `loop()` walkthrough, Firebase paths, timing, known firmware bugs |

### Technical

| Document | Purpose |
|---|---|
| [Module Documentation](technical/MODULE_DOCUMENTATION.md) | What every folder, file and script does |
| [Face Recognition](technical/FACE_RECOGNITION.md) | Models, gallery, matching, integration status, limitations, upstream credit |
| [Waste and Fine Logic](technical/WASTE_AND_FINE_LOGIC.md) | The three fine-calculation locations and which one is active |

### Data and API

| Document | Purpose |
|---|---|
| [Database Design](database/DATABASE_DESIGN.md) | MongoDB collections, GridFS, Firebase tree, synchronisation |
| [API Documentation](api/API_DOCUMENTATION.md) | Every real route with intended and enforced access |

### Guides

| Document | Purpose |
|---|---|
| [Setup Guide](guides/SETUP_GUIDE.md) | Prerequisites, environment variables, start order, first-run checklist |
| [Testing](guides/TESTING.md) | Honest test status and a manual test checklist |
| [Troubleshooting](guides/TROUBLESHOOTING.md) | Symptom → cause → fix tables |

### Project

| Document | Purpose |
|---|---|
| [Known Limitations](project/KNOWN_LIMITATIONS.md) | 41 documented limitations, grouped by area |
| [Future Scope](project/FUTURE_SCOPE.md) | Prioritised roadmap |
| [Contributions](project/CONTRIBUTIONS.md) | Team contributions (pending confirmation) and third-party credits |

### Learning (beginner → advanced)

| Document | Level |
|---|---|
| [Learning Path and Glossary](learning/README.md) | — |
| [01 IoT and Embedded Basics](learning/01_IOT_AND_EMBEDDED_BASICS.md) | 🟢 |
| [02 ESP8266 and Arduino](learning/02_ESP8266_AND_ARDUINO.md) | 🟢 |
| [03 Load Cell and HX711](learning/03_LOAD_CELL_AND_HX711.md) | 🟢 |
| [04 Ultrasonic Sensor, Servo and LEDs](learning/04_ULTRASONIC_SERVO_AND_LEDS.md) | 🟢 |
| [05 Firebase Realtime Database](learning/05_FIREBASE_REALTIME_DATABASE.md) | 🟡 |
| [06 Node.js and Express](learning/06_NODEJS_AND_EXPRESS.md) | 🟡 |
| [07 MongoDB, Mongoose and GridFS](learning/07_MONGODB_MONGOOSE_GRIDFS.md) | 🟡 |
| [08 REST API Design](learning/08_REST_API_DESIGN.md) | 🟡 |
| [09 Authentication: JWT and bcrypt](learning/09_AUTHENTICATION_JWT_BCRYPT.md) | 🟡 |
| [10 React Frontend](learning/10_REACT_FRONTEND.md) | 🟡 |
| [11 Face Recognition with face-api.js](learning/11_FACE_RECOGNITION_FACE_API_JS.md) | 🔴 |
| [12 Hardware–Software Integration](learning/12_HARDWARE_SOFTWARE_INTEGRATION.md) | 🔴 |
| [13 Error Handling and System Design](learning/13_ERROR_HANDLING_AND_SYSTEM_DESIGN.md) | 🔴 |

### Interview and Viva

| Document | Purpose |
|---|---|
| [Project Explanation](interview/PROJECT_EXPLANATION.md) | 30-second, 1-minute and 3-minute scripts; whiteboard guide |
| [Interview Preparation](interview/INTERVIEW_PREPARATION.md) | Study plan, key facts, how to discuss limitations |
| [Technical Questions](interview/TECHNICAL_QUESTIONS.md) | 30 basic, 30 intermediate, 20 advanced questions |
| [Viva Preparation](interview/VIVA_PREPARATION.md) | 30 project viva questions and a demo checklist |
| [Technology Why and Why Not](interview/TECHNOLOGY_WHY_AND_WHY_NOT.md) | Technology choices compared with alternatives |
| [Challenges and Solutions](interview/CHALLENGES_AND_SOLUTIONS.md) | Challenges visible in the code and debugging examples |

### Core Computer Science Subjects

| Document | Purpose |
|---|---|
| [Core Subjects Map](core-subjects/README.md) | Project-to-subject mapping table with verified implementation status |
| [OOPS](core-subjects/OOPS.md) | Where object-oriented ideas do and do not appear |
| [DBMS](core-subjects/DBMS.md) | Schemas, CRUD, keys, relationships, consistency, two-database sync |
| [Operating Systems](core-subjects/OPERATING_SYSTEMS.md) | Processes, threads, event loop, blocking vs non-blocking, embedded execution |
| [Computer Networks](core-subjects/COMPUTER_NETWORKS.md) | Client–server, ports, TCP, HTTP/HTTPS, Wi-Fi, Firebase, failures |
| [DSA](core-subjects/DSA.md) | Data structures and algorithms found in the code, with complexity |
| [Software Engineering](core-subjects/SOFTWARE_ENGINEERING.md) | Modularity, validation, error handling, testing, configuration |
| [Core-Subject Interview Questions](core-subjects/CORE_SUBJECT_INTERVIEW_QUESTIONS.md) | Project-based question bank across all six subjects |

### Diagrams

| Document | Purpose |
|---|---|
| [Diagrams](diagrams/README.md) | All 10 diagrams, presentation versions, conventions and regeneration steps |

## 3. Terminology Used in All Documents

| Term | Meaning |
|---|---|
| **Smart bin / device / firmware** | The ESP8266 with sensors and lid (`Sem5_Edai2/`) |
| **Main backend** | Express server in `edai2/Backend/` (port 5000) |
| **Main frontend / web portal** | React app in `edai2/frontend/` (port 5175) |
| **Face kiosk** | React + face-api.js app in `react-face-auth-master/` (port 5173) |
| **Face server** | Express server in `react-face-auth-master/server/` (port 5174) |
| **Firebase / RTDB** | Firebase Realtime Database |
| **Session** | One disposal: from hand detection to logout sync |
| **Threshold** | Admin-set waste limit per disposal, stored at `/Threshold/value` |
