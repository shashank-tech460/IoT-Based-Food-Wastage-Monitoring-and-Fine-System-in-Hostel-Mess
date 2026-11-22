# Technology Stack

> **Related documents:** [Architecture](ARCHITECTURE.md) · [Technology Why and Why Not](../interview/TECHNOLOGY_WHY_AND_WHY_NOT.md) · [Learning Path](../learning/README.md)

Every technology below was verified in the source code. Versions are the **locked** versions in each `package-lock.json` (the version range in `package.json` is shown when it differs in meaning).

---

## 1. Hardware and Firmware

| Technology | Used for | Source | Notes |
|---|---|---|---|
| ESP8266 microcontroller | Runs the bin firmware, connects to Wi-Fi | `Sem5_Edai2.ino` line 1 | Uses D-style pin labels (D1–D8). Exact board variant not documented |
| Arduino C++ (Arduino IDE) | Firmware language and toolchain | `Sem5_Edai2.ino` | `setup()` / `loop()` structure |
| `ESP8266WiFi` library | Wi-Fi connection | line 1 | Part of the ESP8266 Arduino core |
| `FirebaseESP8266` library | Read/write Firebase Realtime Database | line 2 | |
| `HX711` library | Read the load-cell amplifier | line 4 | |
| `Servo` library | Control the lid servo | line 3 | |
| Load cell + HX711 amplifier | Weigh the bin | lines 43–46 | Capacity not documented |
| Ultrasonic distance sensor | Detect a hand near the bin | lines 37–38 | Model not documented |
| Servo motor | Open/close the lid | line 76 | Model not documented |
| LEDs (green, orange, red) | Status indicators | lines 49–51 | |

Library versions are not recorded in the repository.

## 2. Main Backend: `edai2/Backend`

| Package | Locked version | Used for |
|---|---|---|
| Node.js | not pinned (no `engines` field) | Runtime; uses ES modules and top-level `await` |
| express | 5.1.0 | HTTP server and routing |
| mongoose | 8.19.1 | MongoDB object modelling (`User`, `Complaint`) |
| mongodb | 6.20.0 | GridFS and direct collection access. **Not declared** in `package.json`; installed as a dependency of mongoose |
| firebase-admin | 13.5.0 | Server access to the Firebase Realtime Database |
| jsonwebtoken | 9.0.2 | Create and verify JWTs |
| bcryptjs | 3.0.2 | Password hashing |
| multer | 2.0.2 | `multipart/form-data` photo uploads (memory storage) |
| cors | 2.8.5 | Cross-origin requests |
| dotenv | 17.2.3 | Load `.env` configuration |
| nodemon (dev) | 3.1.10 | Auto-restart in development |

## 3. Main Frontend: `edai2/frontend`

| Package | Locked version | Used for |
|---|---|---|
| react / react-dom | 19.1.1 | User interface |
| react-router-dom | 7.8.2 | Page routing and protected routes |
| axios | 1.12.2 | HTTP requests to the backend |
| firebase (JS SDK) | 12.4.0 | Read/write the threshold in Firebase |
| tailwindcss + @tailwindcss/vite | 4.1.13 | Utility-first styling |
| react-icons | 5.5.0 | Icons |
| vite (dev) | 7.1.4 | Dev server, proxy and build tool |
| @vitejs/plugin-react (dev) | 5.0.2 | React support for Vite |
| eslint (dev) | 9.34.0 | Linting |

## 4. Face Kiosk: `react-face-auth-master`

| Package | Locked version | Used for |
|---|---|---|
| react / react-dom | 18.2.0 | User interface |
| react-router-dom | 6.11.1 | Routing (`/`, `/login`, `/protected`) |
| face-api.js | 0.22.2 | Face detection, landmarks and recognition in the browser (built on TensorFlow.js) |
| firebase (JS SDK) | 9.23.0 | Listen to `/solve`, write `/lastDetected` |
| tailwindcss | 3.3.2 | Styling (with PostCSS 8.4.23 and autoprefixer 10.4.14) |
| vite (dev) | 4.3.5 | Dev server and proxy |
| eslint (dev) | 8.40.0 | Linting |

## 5. Face Server: `react-face-auth-master/server`

| Package | Locked version | Used for |
|---|---|---|
| express | 5.1.0 | HTTP server |
| mongodb | 6.19.0 | GridFS photo storage |
| multer | 1.4.4 | Photo upload |
| cors | 2.8.5 | Cross-origin requests |
| dotenv | 17.2.2 | Configuration |
| nodemon (dev) | 3.1.10 | Auto-restart |

## 6. Cloud and Data Services

| Service | Used for | Used by |
|---|---|---|
| Firebase Realtime Database | Live coordination between device, kiosk, portal and backend | All programs |
| Firebase Authentication | E-mail/password sign-in **for the device only** | Firmware (lines 69–71) |
| MongoDB | Permanent storage of users, complaints and monthly data | Main backend |
| MongoDB GridFS | Storage of student photos | Main backend, face server |

## 7. Declared but Unused

These appear in `package.json` or are initialised, but no code path uses them. They are **not** part of the working stack.

| Item | Where | Status |
|---|---|---|
| react-hook-form 7.63.0 | Main frontend `package.json` | Never imported |
| Firebase Auth (browser) | `edai2/frontend/src/config/firebase.js` line 19 | Initialised, never used to sign in |
| gridfs-stream 1.1.1, multer-gridfs-storage 5.0.2 | Face server `package.json` | Never required |
| @headlessui/react 1.7.14 | Face kiosk | Used only by the unrouted `UserSelect` page |
| 5 of 8 face-api.js models | `react-face-auth-master/public/models/` | Only SSD MobileNet v1, 68-point landmarks and the recognition net are loaded |
| Remix Icon CSS classes (`ri-*`) | Several JSX files | The icon font is never loaded, so these icons do not appear |

## 8. Not Used

The following are **not** part of this project, even though they are common in similar projects: MQTT, ESP32, Raspberry Pi, Python/OpenCV, SQL databases, Redux, payment gateways, e-mail services, Docker, CI pipelines, automated test frameworks.
