# Computer Networks Concepts in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Architecture § 4 Communication Matrix](../architecture/ARCHITECTURE.md#4-communication-matrix) · [REST API Design (learning)](../learning/08_REST_API_DESIGN.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#4-computer-networks)

---

## 1. Client–Server Architecture

**Simple:** a client asks for something; a server answers.

| Client | Server | Protocol | Status |
|---|---|---|---|
| Browser (main frontend) | Main backend `:5000` (via Vite `:5175`) | HTTP | Directly implemented |
| Browser (face kiosk) | Face server `:5174` (via Vite `:5173`) | HTTP | Directly implemented |
| Browser (face kiosk) | Main backend `:5000` (direct `fetch`) | HTTP | Directly implemented |
| Main backend, face server | MongoDB `:27017` (default in code) | MongoDB wire protocol over TCP | Used through a library |
| ESP8266, browsers, backend | Firebase Realtime Database (cloud) | HTTPS / secure WebSocket via SDKs | Used through a library |

Firebase makes the device and kiosk communicate **indirectly**: both are clients of the same cloud database. It works like publish/subscribe through a shared data store.

## 2. Layered View (TCP/IP Model)

| Layer | What it means here |
|---|---|
| Application | HTTP (REST API), MongoDB protocol, Firebase protocols |
| Transport | **TCP** for all of the above |
| Internet | IP: `127.0.0.1`/`localhost` for local services; public IPs for Firebase |
| Link | Wi-Fi (ESP8266 and possibly the PC), Ethernet or loopback |

## 3. Ports Used in the Project

| Port | Service | Defined in |
|---|---|---|
| 5000 | Main backend (Express) | `edai2/Backend/server.js` line 52 (`PORT` default) |
| 5173 | Face kiosk (Vite default port) | not configured explicitly |
| 5174 | Face server (Express) | `react-face-auth-master/server/index.js` line 97 |
| 5175 | Main frontend (Vite, `strictPort: true`) | `edai2/frontend/vite.config.js` line 9 |
| 27017 | MongoDB (default port in the fallback URIs) | `server.js` line 20, `server/index.js` line 11 |
| 443 | HTTPS to Firebase (standard port) | Used by the Firebase libraries |

**Simple:** an IP address finds the computer; a port finds the program on that computer.

## 4. IP Addresses and DNS

| Item | In the project | Status |
|---|---|---|
| Loopback address | `127.0.0.1` / `localhost` in MongoDB URIs and the kiosk's `http://localhost:5000` calls | Directly implemented |
| ESP8266 IP | Obtained from the Wi-Fi router automatically (the sketch calls `WiFi.begin` without static IP settings, so DHCP is used) | Used through a library |
| DNS | Hostnames such as `*.firebaseio.com` are resolved to IP addresses by DNS before connecting | Used through a library/runtime |
| `localhost` limitation | The kiosk calls `http://localhost:5000`; on another computer, `localhost` would mean that computer, so the call fails | Directly implemented (limitation) |

## 5. TCP vs UDP

| | TCP | UDP |
|---|---|---|
| Connection | Connection-oriented (handshake) | Connectionless |
| Reliability | Guaranteed, ordered delivery | No guarantee |
| Used in project | HTTP, MongoDB, Firebase all run over TCP | **Not used directly by project code** (DNS lookups commonly use UDP inside the OS) |

**How to answer:** "All our communication is over TCP because we need reliable delivery: a lost fine update would be a real error. UDP suits things like live video streaming where speed matters more than every packet."

## 6. HTTP and HTTPS

| | HTTP | HTTPS |
|---|---|---|
| Encryption | None | TLS encryption |
| Used for | All local calls between browsers and the Node.js servers | Firebase traffic (cloud) |

> **Security note:** local API calls (including the JWT and passwords during login) travel **unencrypted** over HTTP. That is acceptable only on `localhost`. A real deployment needs HTTPS. See [Security Policy](../../SECURITY.md).

### Request and response anatomy (real example)

```http
POST /api/auth/login HTTP/1.1
Host: localhost:5175
Content-Type: application/json

{"email":"student@example.com","password":"..."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"message":"Login successful","token":"<jwt>","user":{"id":"...","email":"...","role":"student"}}
```

Vite (port 5175) forwards this request to `localhost:5000`. Status codes used: [REST API Design](../learning/08_REST_API_DESIGN.md#4-how-does-it-work).

## 7. Actual Communication Paths

### 7.1 ESP8266 ↔ Firebase

| Step | Detail | Source |
|---|---|---|
| 1 | Join Wi-Fi in station mode: `WiFi.begin(SSID, PASSWORD)` | `Sem5_Edai2.ino` 58 |
| 2 | Configure API key, database URL, e-mail/password; `Firebase.begin()` signs in | 67–71 |
| 3 | Each loop: `Firebase.getBool(..., "/lastDetected/check")` (a request–response to the cloud) | 185 |
| 4 | Writes: `Firebase.setBool("/solve")`, `setFloat("/First")`, `setFloat("/lastDetected/month/waste")`, etc. | 169–246 |

The device **polls** (asks repeatedly). It does not open a streaming listener in this sketch.

### 7.2 Main backend ↔ MongoDB

`mongoose.connect(MONGO_URI)` plus a second native `MongoClient` for GridFS (`config/db.js`, `config/gridfs.js`). The driver keeps a pool of TCP connections; queries and replies travel over them.

### 7.3 React frontend ↔ backend APIs

```text
Browser ──HTTP──► localhost:5175 (Vite dev server)
                     │  proxy rule '/api' → http://localhost:5000
                     ▼
                  localhost:5000 (Express) ──► MongoDB
```

Because the browser talks to its own origin (5175), no CORS issue arises for the main frontend.

### 7.4 Face kiosk ↔ face server and backend

| Call | Path | Cross-origin? |
|---|---|---|
| Photos | `fetch("/api/users")` → Vite `:5173` proxy → face server `:5174` | No (same origin, proxied) |
| Sync | `fetch("http://localhost:5000/api/sync/login")` directly | **Yes** (5173 → 5000). Allowed because the backend uses `cors()` for all origins |

### 7.5 Modules connected only through Firebase

| Writer | Path | Reader |
|---|---|---|
| ESP8266 | `/solve` | Face kiosk (`onValue` listener) |
| Face kiosk | `/lastDetected/check` | ESP8266 (polling) |
| Main frontend | `/Threshold/value` | ESP8266 |
| ESP8266 | `/lastDetected/month/*` | Main backend (logout sync) |

The browser SDKs keep a long-lived connection (typically a secure WebSocket, with fallbacks) so changes arrive without polling.

## 8. Latency

| Source of delay | Approximate size | Source |
|---|---|---|
| Firmware polling interval | ~1.5 s per loop (estimate) plus Firebase round-trip | [Firmware § 6](../hardware/FIRMWARE.md#6-timing) |
| Servo settle wait | 2 s each time | `.ino` 197, 208 |
| Kiosk countdown | 3 s | `Login.jsx` 102–126 |
| Logout sync | ≥ 6 s wait + up to 5 × 1 s polls | `syncLogout.js` |
| Cloud round-trip | Depends on internet connection | — |

**Interview point:** "Most of our delay is designed waiting, not network speed."

## 9. Timeouts and Connection Failures

| Situation | What the code does | Status |
|---|---|---|
| Axios / `fetch` request timeouts | **No timeout configured** anywhere (`timeout` not found in source) | Not found in implementation |
| ESP8266 Wi-Fi lost at start | Loops forever in `setup()` | Directly implemented (limitation) |
| ESP8266 Firebase request fails | Result checked by `if (...)` in most places; failures otherwise ignored; no retry | Partially demonstrated |
| Backend cannot reach MongoDB at start | Logs the error and exits | Directly implemented |
| Kiosk cannot reach backend | `.catch(() => null)` → continues silently | Directly implemented |
| Analytics request fails | Dashboard shows sample data | Directly implemented (risk) |
| Offline buffering / retry with back-off | — | Not found in implementation |

**How to answer "What happens if the network disconnects?":** "On the device, the session data for that disposal can be lost because there is no offline queue. On the backend, logout sync uses whatever Firebase holds after its wait. On the dashboard, a failed request falls back to sample data. Retries, timeouts and an offline buffer are on our improvement list."

## 10. Authentication During Communication

| Channel | Mechanism | Status |
|---|---|---|
| Browser → backend | JWT in `Authorization: Bearer <token>` header | Directly implemented (on some routes) |
| ESP8266 → Firebase | E-mail/password sign-in; the library then sends an ID token with requests | Used through a library |
| Backend → Firebase | Service-account credentials (firebase-admin) | Used through a library |
| Browser → Firebase | No sign-in in current code | Not found in implementation |
| Kiosk → backend sync | No authentication | Not found in implementation |
| Transport encryption locally | None (HTTP) | Not found in implementation |

## 11. Summary

| Concept | Status | Project example |
|---|---|---|
| Client–server | Directly implemented | React ↔ Express ↔ MongoDB |
| Ports | Directly implemented | 5000, 5173, 5174, 5175, 27017 |
| IP / localhost | Directly implemented | `http://localhost:5000` |
| DNS | Used through a library/runtime | Firebase hostnames |
| TCP | Used through a library/runtime | All traffic |
| UDP | Not found in project code | — |
| HTTP | Directly implemented | REST API |
| HTTPS | Used through a library | Firebase only |
| REST | Directly implemented | `/api/...` routes |
| Wi-Fi | Directly implemented | `WiFi.begin` on ESP8266 |
| Proxy | Directly implemented | Vite `/api` proxy |
| CORS | Directly implemented | `app.use(cors())` |
| Timeouts / retries | Not found in implementation | — |
