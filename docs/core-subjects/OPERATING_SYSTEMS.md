# Operating Systems Concepts in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Node.js and Express (learning)](../learning/06_NODEJS_AND_EXPRESS.md) · [ESP8266 and Arduino (learning)](../learning/02_ESP8266_AND_ARDUINO.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#3-operating-systems)

---

## 1. Processes

**Simple:** a process is a running program with its own memory, given to it by the operating system.

| Process | What runs it | OS | Status |
|---|---|---|---|
| Main backend (`npm run dev` → Node.js) | Node.js runtime | Developer PC | Used through a library/runtime |
| Face server (`npm start` → Node.js) | Node.js runtime | Developer PC | Used through a library/runtime |
| Main frontend dev server (Vite) | Node.js runtime | Developer PC | Used through a library/runtime |
| Face kiosk dev server (Vite) | Node.js runtime | Developer PC | Used through a library/runtime |
| Browser tabs for the portal and kiosk | Browser (typically separate renderer processes) | Developer PC | Used through a library/runtime |
| MongoDB server | `mongod` | Developer PC or hosted | Used through a library/runtime |
| Firmware | **No operating system process.** The sketch runs directly on the ESP8266 | — | See § 9 |

So a full demo runs **at least four Node.js processes** plus the browser and MongoDB. Each listens on its own **port** ([Computer Networks](COMPUTER_NETWORKS.md#3-ports-used-in-the-project)).

Process control seen in code:

| Code | Meaning | Source |
|---|---|---|
| `process.exit(1)` when MongoDB or GridFS connection fails | Terminate the process with an error code | `config/db.js` line 11, `server.js` line 24 |
| `process.env.PORT`, `process.env.MONGO_URI` | Read environment variables given to the process | `server.js` |
| `nodemon server.js` | A parent process that restarts the backend when files change | `package.json` `dev` script |

## 2. Threads

**Simple:** a thread is a sequence of instructions inside a process. A process can have several threads.

| Component | Thread model (accurate) | Status |
|---|---|---|
| Node.js backend | **Your JavaScript runs on one main thread.** Node.js (via libuv) also has an internal thread pool used for some operations such as file-system work and some crypto/DNS functions. Network sockets are handled by the OS's non-blocking I/O mechanism, not one thread per request | Used through a library/runtime |
| bcryptjs password hashing | `bcryptjs` is a **pure JavaScript** library. It runs on the main thread; its async API splits the work into small chunks scheduled on the event loop so other requests can interleave. (The native `bcrypt` package would use the libuv thread pool instead; it is **not** used here) | Used through a library |
| React apps / face-api.js | JavaScript runs on the browser's main thread. TensorFlow.js (used by face-api.js) can use the GPU through WebGL when available | Used through a library/runtime |
| Web Workers / worker_threads | — | **Not found in implementation** |
| ESP8266 firmware | One main loop written by the team. The Wi-Fi stack runs in the background when the sketch yields (for example during `delay()`) | Used through a library/runtime |

> **Important accuracy point:** `async`/`await` in this project does **not** create new OS threads. It lets one thread pause a function while waiting for I/O and run other work meanwhile.

## 3. Concurrency vs Parallelism

| Term | Simple meaning | In Smart Sentinel |
|---|---|---|
| **Concurrency** | Several tasks *in progress* at once, taking turns | The backend handles many HTTP requests at once by switching between them at `await` points |
| **Parallelism** | Several tasks *running at the same instant* on different CPU cores | The five programs are separate processes, so the OS can run them on different cores. Inside one Node.js process, the project's JavaScript is not parallel |

### Real concurrency issues in the code

| Issue | Where | Explanation | Status |
|---|---|---|---|
| Overlapping face-detection runs | `Login.jsx` lines 142–299 | `setInterval(async () => {...}, 1000 / 15)` starts a new detection every ~66 ms even if the previous one has not finished, so several detections and network calls can be in flight together | Directly implemented (as a bug) |
| Lost update on a student document | `syncLogout.js`, `markFineAsPaid` | Read document → change in JavaScript → `save()`. Two overlapping requests for the same student can overwrite each other | Theoretical risk, relevant |
| Device vs backend race | `syncLogout.js` lines 112–155 | Backend must wait for the ESP8266 to finish weighing; solved with a fixed wait and polling, not synchronisation | Partially demonstrated |

These are classic OS ideas (race conditions, critical sections), even though no locks or semaphores are used.

## 4. Asynchronous Programming and the Event Loop

**Simple:** instead of waiting idle for slow work (database, network), the program registers "call me back when done" and continues.

### The Node.js event loop (simplified)

```text
┌─► timers         (setTimeout / setInterval callbacks)
│   pending I/O callbacks
│   poll           (new I/O events: incoming HTTP data, DB replies)
│   check          (setImmediate callbacks)
└── close callbacks
       ▲ promise callbacks (await continuations) run between steps
```

### Asynchronous patterns used

| Pattern | Example | Source |
|---|---|---|
| `async`/`await` | Almost every controller (`await User.findOne(...)`) | `authController.js` |
| Promise wrapping a callback/stream | `new Promise((resolve, reject) => { uploadStream.on('finish', ...) })` | `config/gridfs.js` lines 24–28 |
| Non-blocking timer | `const wait = (ms) => new Promise((r) => setTimeout(r, ms));` | `utils/syncLogout.js` line 17 |
| Event listener | `weightRef.on('value', async (snapshot) => {...})` (Firebase) | `services/firebaseWasteProcessor.js` line 44 |
| Callback after server starts | `app.listen(PORT, async () => {...})` | `server.js` line 54 |
| Browser timers | `setInterval` for scanning and countdown | `Login.jsx` lines 104, 142 |

**Why the 6-second wait in logout sync does not freeze the server:** `await wait(6000)` uses `setTimeout`. The function is paused, but the event loop keeps serving other requests during those 6 seconds.

## 5. Blocking vs Non-Blocking Operations

| Operation | Blocking? | Where | Comment |
|---|---|---|---|
| MongoDB queries, Firebase calls, HTTP | Non-blocking | Backend, frontends | Handled through the event loop |
| `await wait(6000)` | Non-blocking | Logout sync | Timer-based |
| CPU work in JavaScript (loops, `reduce`, face descriptor maths) | Blocks the thread while it runs | Analytics, face matching | Short in a prototype |
| `delay(2000)`, `delay(300)` | **Blocking** | Firmware | The ESP8266 does nothing else during the delay (except background Wi-Fi tasks) |
| `while (WiFi.status() != WL_CONNECTED) delay(500);` | **Blocking** | Firmware `setup()` | Waits forever without Wi-Fi |
| `pulseIn(ECHO, HIGH)` | **Blocking** (up to its default 1-second timeout) | Firmware | Busy-waits for the echo |
| `scale.get_units(10)` | **Blocking** (~1 s at 10 samples/s) | Firmware | Waits for 10 HX711 readings |

## 6. CPU and Memory

| Resource | Observation | Source | Status |
|---|---|---|---|
| Memory for uploads | `multer.memoryStorage()` keeps the whole uploaded photo in RAM (limit 5 MB) before writing to GridFS | `routes/authRoutes.js` 23, 30 | Directly implemented |
| Unlimited upload memory | Face server uses memory storage **without a size limit** | `server/index.js` 27 | Directly implemented (risk) |
| Streaming instead of loading | Images are **streamed** to the client with `.pipe(res)` instead of loading the whole file into memory | `routes/imageRoutes.js` 33, `server/index.js` 91 | Directly implemented |
| Face gallery in memory | All face descriptors are kept in browser memory (`useState`) | `Login.jsx` 47 | Directly implemented |
| ESP8266 memory | Very limited RAM; the sketch uses global variables and a small fixed set of objects | `Sem5_Edai2.ino` | Used through a library/runtime |
| CPU-heavy face detection | Runs ~15 times per second in the browser | `Login.jsx` 299 | Directly implemented |

## 7. I/O Operations

| I/O type | Example |
|---|---|
| Network I/O | HTTP requests, MongoDB wire protocol, Firebase (see [Computer Networks](COMPUTER_NETWORKS.md)) |
| Device I/O (browser) | Webcam via `navigator.mediaDevices.getUserMedia` (`Login.jsx` 129–137) |
| Device I/O (microcontroller) | GPIO reads/writes, HX711 serial clocking, servo PWM, serial monitor output |
| Standard input | `readline` in `scripts/createUserCLI.js` (asks for e-mail and password in the terminal) |
| Environment | `.env` file read by `dotenv` at start-up |

## 8. Scheduling Concepts

| Concept | In the project | Status |
|---|---|---|
| OS process scheduling (round-robin, priority, etc.) | The OS schedules the Node.js, browser and MongoDB processes; the project does not control this | Theoretical relevance only |
| Event-loop scheduling | Timers, I/O callbacks and promise continuations decide what JavaScript runs next | Used through a library/runtime |
| Periodic tasks | `setInterval` scan every ~66 ms; firmware loop with `delay(300)` | Directly implemented |
| Cooperative multitasking | ESP8266: the sketch must yield (via `delay()` or returning from `loop()`) so the Wi-Fi stack can run; long blocking code without yielding can trigger the watchdog | Used through a library/runtime |

## 9. Embedded-System Execution (ESP8266)

| Aspect | Desktop OS (Windows/Linux) | ESP8266 in this project |
|---|---|---|
| Operating system | Full OS with processes and threads | No general-purpose OS; Arduino core runs the sketch |
| Programs | Many | One (`setup()` once, `loop()` forever) |
| Multitasking | Pre-emptive by the OS | Cooperative: background Wi-Fi runs when the sketch yields |
| Memory | Gigabytes | Very small RAM; globals like `initialWeight`, `lastCheck` |
| Timing | Non-deterministic | Mostly blocking delays (`delay`, `pulseIn`, `get_units`) |
| Failure | Process crash → restart | Watchdog reset or hang (e.g. waiting forever for Wi-Fi) |

**How to answer "How does OS knowledge apply?":** "On the server side, I understand that Node.js runs our JavaScript on a single thread and uses the event loop for non-blocking I/O, which is why the 6-second wait in logout sync does not block other users. On the device side, there is no OS; the firmware is one blocking loop, so a 2-second `delay()` really stops everything. And the kiosk's `setInterval` shows a concurrency bug, because a new scan starts before the previous one ends."

## 10. Summary

| Concept | Status | Best project example |
|---|---|---|
| Process | Used through a library/runtime | 4 Node.js processes + browser + MongoDB |
| Thread | Used through a library/runtime | Single JS thread; no worker threads |
| Concurrency | Directly implemented | Many requests interleaving; overlapping scans |
| Parallelism | Used through a library/runtime | Separate processes on multiple cores |
| Asynchronous programming | Directly implemented | `async/await`, Promise-wrapped streams |
| Event loop | Used through a library/runtime | Non-blocking 6-s wait in logout sync |
| Blocking vs non-blocking | Directly implemented | Firmware `delay()` vs backend `setTimeout` |
| Memory management | Partially demonstrated | Memory uploads vs streamed downloads |
| Scheduling | Used through a library/runtime | Event-loop phases; cooperative ESP8266 |
| Locks / semaphores | Not found in implementation | — |
