# Technology: Why and Why Not

> **Related documents:** [Tech Stack](../architecture/TECH_STACK.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Learning Path](../learning/README.md) · [Technical Questions](TECHNICAL_QUESTIONS.md)

For every major choice: why it fits this project, what else could have been used, and when the alternative would be better.

---

## 1. Summary Table

| Area | Chosen | Main alternative | Choose the alternative when… |
|---|---|---|---|
| Microcontroller | ESP8266 | ESP32 | You need more pins, Bluetooth, more speed or camera support |
| Weight sensing | Load cell + HX711 | Industrial scale with serial output | Accuracy and certification matter more than cost |
| Presence sensing | Ultrasonic sensor | PIR / IR proximity | You need cheaper or simpler detection with fewer false echoes |
| Lid actuator | Servo motor | Linear actuator | The lid is heavy |
| Device ↔ software link | Firebase RTDB | MQTT broker | Many devices, low bandwidth, explicit event topics |
| Backend | Node.js + Express | Python (FastAPI/Flask) | Face recognition or ML runs on the server |
| Database | MongoDB | PostgreSQL | Strong relations and transactions are needed |
| Photo storage | GridFS | Cloud object storage | Many large files and CDN delivery |
| Face recognition | face-api.js (browser) | Python + OpenCV/dlib server | Higher accuracy, central descriptor storage, liveness checks |
| Auth | JWT + bcrypt | Sessions + cookies / SSO | Need instant revocation or college single sign-on |
| Frontend | React + Vite + Tailwind | Angular / Vue | Team preference or an existing ecosystem |

---

## 2. Detailed Comparisons

### 2.1 ESP8266 vs ESP32 vs Raspberry Pi

| Criterion | ESP8266 (chosen) | ESP32 | Raspberry Pi |
|---|---|---|---|
| Wi-Fi | ✅ | ✅ (+ Bluetooth) | ✅ |
| GPIO pins | Few | Many | Many |
| Runs camera + face recognition | ❌ | Limited | ✅ |
| Cost and power | Lowest | Low | Higher |
| Boot time | Instant | Instant | Tens of seconds |

**Why chosen:** cheapest board that can read sensors and use Wi-Fi with a Firebase library.
**Why not ESP32:** not needed for the sensor count used, though it would give more headroom.

### 2.2 Firebase RTDB vs MQTT vs direct REST

| Criterion | Firebase RTDB (chosen) | MQTT | Device → REST backend |
|---|---|---|---|
| Real-time push to browser | ✅ built in | Needs a WebSocket bridge | ❌ polling |
| Stores last state | ✅ | Retained messages only | ✅ (in MongoDB) |
| Server to run | None (managed) | Broker | Our backend |
| Device library | ✅ | ✅ | HTTP client |
| Security model | Database rules | Broker ACLs | API auth |

**Why chosen:** live updates and storage with no extra server; quick to prototype.
**Why not:** creates a second database and the sync problem.

### 2.3 MongoDB vs SQL

**Why MongoDB:** user + monthly history fits one document; flexible fields during development; good Node.js support.
**Why not SQL:** SQL would enforce relations and uniqueness more strictly, which this project needs for `studentId`.

### 2.4 face-api.js vs Python OpenCV

| Criterion | face-api.js (chosen) | Python OpenCV / dlib |
|---|---|---|
| Where it runs | Browser | Server |
| Setup | npm package + model files | Python environment, native libraries |
| Speed with many users | Slower (descriptors rebuilt per page load) | Faster with stored descriptors |
| Maintenance | Last release 0.22.2 | Actively maintained ecosystem |

**Why chosen:** no ML server; an open-source React template already used it.
**Why not:** less control over accuracy, no liveness, gallery rebuilt on each start.

### 2.5 JWT vs sessions

**Why JWT:** stateless; easy for a React SPA.
**Why not:** cannot be revoked early; stored in `localStorage` here, which is exposed to XSS.

### 2.6 Calculating the fine on the device vs on the server

| Option | Pros | Cons |
|---|---|---|
| On device (current) | Works during the session without the backend | Re-flash to change; duplicated logic; harder to audit |
| On server (recommended) | One source of truth; easy to change; testable | Device must report raw weights reliably |

---

## 3. Technologies Deliberately Not Used

| Technology | Reason |
|---|---|
| MQTT | Firebase covered real-time needs |
| Redux | Context API was enough for auth state |
| Docker | Local prototype only |
| Payment gateway | Out of scope; payments are marked manually by the admin |
| E-mail service | Not implemented; warning is logged only |
