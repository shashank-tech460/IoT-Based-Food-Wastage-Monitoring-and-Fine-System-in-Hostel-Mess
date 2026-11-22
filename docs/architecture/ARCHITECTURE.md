# System Architecture

> **Related documents:** [Data Flow](DATA_FLOW.md) · [Tech Stack](TECH_STACK.md) · [Module Documentation](../technical/MODULE_DOCUMENTATION.md) · [Database Design](../database/DATABASE_DESIGN.md) · [Diagrams](../diagrams/README.md)

---

## 1. The Big Picture in Simple Words

Think of Smart Sentinel as a team of five workers who never call each other directly. Instead, they read and write messages on a **shared live notice board**. That board is the **Firebase Realtime Database**.

- The **bin** (ESP8266) writes "someone's hand is here" and reads "should I open the lid?".
- The **face kiosk** reads "someone's hand is here", recognises the face and writes "open the lid".
- The **main backend** copies the session's waste and fine numbers from the board into the permanent record (**MongoDB**).
- The **web portal** shows the permanent record to admins and students.
- The **face server** hands out student photos so the kiosk knows whose face is whose.

![Complete system architecture](../diagrams/png/01-system-architecture.png)

*Figure 1: Complete system architecture. Editable source: [`01-system-architecture.svg`](../diagrams/source/01-system-architecture.svg)*

---

## 2. The Five Programs

| # | Program | Folder | Port | Start command | Main responsibility |
|---|---|---|---|---|---|
| 1 | Firmware | [`Sem5_Edai2/`](../../Sem5_Edai2/) | — | Upload with Arduino IDE | Sense hand, move lid, weigh waste, calculate fine |
| 2 | Main backend | [`edai2/Backend/`](../../edai2/Backend/) | 5000 | `npm run dev` | REST API, authentication, MongoDB, Firebase ↔ MongoDB sync |
| 3 | Main frontend | [`edai2/frontend/`](../../edai2/frontend/) | 5175 | `npm run dev` | Admin, student and public web pages |
| 4 | Face kiosk | [`react-face-auth-master/`](../../react-face-auth-master/) | 5173 (Vite default) | `npm run dev` | Camera, face recognition, lid open/close requests |
| 5 | Face server | [`react-face-auth-master/server/`](../../react-face-auth-master/server/) | 5174 | `npm start` | Serve registered student photos from GridFS |

Port sources: [`server.js`](../../edai2/Backend/server.js) line 52, [`edai2/frontend/vite.config.js`](../../edai2/frontend/vite.config.js) line 9, [`react-face-auth-master/server/index.js`](../../react-face-auth-master/server/index.js) line 97.

---

## 3. Two Kinds of Storage

| Storage | Role | Analogy | Holds |
|---|---|---|---|
| **Firebase Realtime Database** | Live coordination between programs | A whiteboard everyone watches | Current session: `/solve`, `/lastDetected`, `/Threshold` |
| **MongoDB** | Permanent system of record | A filing cabinet | Users, monthly waste and fines, complaints, photos (GridFS) |

Why both?

- The ESP8266 can talk to Firebase easily with a ready-made library and receives changes quickly.
- MongoDB is better for structured records, queries and analytics used by the web portal.

The price of using both is **synchronisation**: data must be copied between them at login and logout. That is the job of the sync utilities. See [Database Design](../database/DATABASE_DESIGN.md#4-how-mongodb-and-firebase-stay-in-sync).

---

## 4. Communication Matrix

Who talks to whom, and how:

| From → To | Method | What is exchanged | Source |
|---|---|---|---|
| Firmware → Firebase | FirebaseESP8266 library (HTTPS) | Toggle `/solve`; write `/First`, `/Second`, `/lastDetected/month/waste`, `/lastDetected/month/finesPending` | `Sem5_Edai2.ino` lines 165–248 |
| Firebase → Firmware | Polling with `getBool` / `getFloat` | Every loop: `/lastDetected/check`. When a hand is detected: `/solve`. After the lid closes: `/Threshold/value` and current month values | same |
| Face kiosk ↔ Firebase | Firebase JS SDK (`onValue`, `set`, `get`) | Listen to `/solve`; write `/lastDetected`, `/lastDetected/check`, `/students/{id}` | `Layout.jsx`, `Login.jsx`, `Protected.jsx`, `Home.jsx` |
| Face kiosk → Face server | HTTP via Vite proxy `/api` → `localhost:5174` | List photos, download photos | `react-face-auth-master/vite.config.js`, `Login.jsx` |
| Face kiosk → Main backend | HTTP `fetch` to `http://localhost:5000` (hard-coded) | `/api/sync/login`, `/api/sync/logout`, student lookup, aggregate | `Login.jsx`, `Protected.jsx`, `Layout.jsx` |
| Main frontend → Main backend | Axios via Vite proxy `/api` → `localhost:5000` | All REST calls | `edai2/frontend/vite.config.js` |
| Main frontend → Firebase | Firebase JS SDK | Read/write `/Threshold` | `services/firebaseService.js` |
| Main backend ↔ Firebase | firebase-admin SDK | Write `/lastDetected` at login; read and rewrite at logout | `utils/syncLogin.js`, `utils/syncLogout.js` |
| Main backend ↔ MongoDB | Mongoose + native driver | Users, complaints, GridFS photos | `config/db.js`, `config/gridfs.js` |
| Face server ↔ MongoDB | Native driver | GridFS photos | `server/index.js` |

> **Important:** the firmware never talks to the Node.js backend directly. All device coordination goes through Firebase.

---

## 5. The Two Firebase "Handshake" Flags

Two boolean values coordinate the whole session:

| Flag | Written by | Read by | Meaning |
|---|---|---|---|
| `/solve` | Firmware (toggles it when a hand is closer than 10 cm) | Face kiosk | `true` = start a session (go to scanning); `false` = end the session (log out) |
| `/lastDetected/check` | Face kiosk (and backend logout sync) | Firmware | `true` = open the lid and take the "before" weight; `false` = close the lid and take the "after" weight |

The firmware reacts only when `check` **changes** (it remembers the last value in `lastCheck`, line 189).

---

## 6. Layered View

| Layer | Components |
|---|---|
| **Perception (sensors/actuators)** | Load cell + HX711, ultrasonic sensor, servo motor, LEDs |
| **Edge device** | ESP8266 running the firmware |
| **Real-time cloud** | Firebase Realtime Database |
| **Application services** | Main backend (Express), face server (Express) |
| **Persistence** | MongoDB (collections + GridFS) |
| **Presentation** | Main frontend (admin/student/public), face kiosk |

---

## 7. Frontend and Backend Structure

![Frontend and backend architecture](../diagrams/png/07-frontend-backend-architecture.png)

*Figure 2: Frontend–backend architecture. Source: [`07-frontend-backend-architecture.svg`](../diagrams/source/07-frontend-backend-architecture.svg)*

The main backend follows a simple **routes → controllers → models** pattern:

| Folder | Role |
|---|---|
| `routes/` | Map URLs and HTTP methods to handler functions |
| `middleware/` | `protect`: checks the JWT in the `Authorization` header |
| `controllers/` | Business logic (sign-up, login, students, fines, complaints, sync) |
| `models/` | Mongoose schemas (`User`, `Complaint`) |
| `utils/` | Token generation and the two sync functions |
| `services/` | Firebase waste processor (currently inactive, see [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md)) |
| `config/` | MongoDB and GridFS connections |

More detail: [Module Documentation](../technical/MODULE_DOCUMENTATION.md).

---

## 8. Key Design Decisions and Trade-offs

| Decision | Benefit | Trade-off |
|---|---|---|
| Firebase as the device ↔ software bus | Simple device code; live updates in the browser | Requires correct database rules; adds a second data store |
| Fine calculated on the ESP8266 | Works without the backend during the session | Changing the fine rate means re-flashing the device; logic duplicated elsewhere |
| Face recognition in the browser (face-api.js) | No Python/GPU server needed | Slower with many students; no liveness check |
| Separate face server | Re-used upstream template structure | One more program to run and configure |
| One shared `/lastDetected` node | Very simple session model | Only one bin and one session at a time |
| Logout sync waits about 6 s and polls | Gives the device time to weigh and write | Slow; races are still possible |

---

## 9. Deployment Status

All five programs run on **one local computer** (`localhost`). The face kiosk calls `http://localhost:5000` directly, so it must run on the same machine as the main backend. There is no production build, HTTPS, container or cloud deployment configuration in the repository.

See [Setup Guide](../guides/SETUP_GUIDE.md) and [Known Limitations](../project/KNOWN_LIMITATIONS.md).
