# 05 · Firebase Realtime Database

> **Level:** 🟡 Intermediate · **Previous:** [04 Ultrasonic, Servo, LEDs](04_ULTRASONIC_SERVO_AND_LEDS.md) · **Next:** [06 Node.js and Express](06_NODEJS_AND_EXPRESS.md) · **Project docs:** [Database Design](../database/DATABASE_DESIGN.md#3-firebase-realtime-database-tree), [Architecture](../architecture/ARCHITECTURE.md)

---

## 1. What Is It?

The Firebase Realtime Database (RTDB) is a cloud database from Google that stores data as **one big JSON tree**. Its special feature: when a value changes, every connected client that is **listening** gets the new value almost immediately.

## 2. Why Do We Need It?

Smart Sentinel has a device (ESP8266), a browser kiosk and a backend that must react to each other within seconds. Firebase acts as a **shared live whiteboard** that all of them can read and write, without building a custom real-time server.

## 3. Where Is It Used in Our Project?

| Program | Library | What it does with Firebase |
|---|---|---|
| Firmware | `FirebaseESP8266` | Toggles `/solve`; reads `/lastDetected/check`; writes weights, waste, fines |
| Face kiosk | Firebase JS SDK 9 | Listens to `/solve`; writes `/lastDetected`, `check`, `/students/{id}` |
| Main frontend | Firebase JS SDK 12 | Reads/writes `/Threshold` |
| Main backend | firebase-admin 13 | Login sync writes `/lastDetected`; logout sync reads and rewrites it |

## 4. How Does It Work?

### Data model

```json
{
  "solve": true,
  "Threshold": { "value": 100, "updatedAt": 1700000000000 },
  "lastDetected": {
    "check": false,
    "id": "STUDENT_ID",
    "month": { "year": 2025, "month": 6, "waste": 450, "finesPending": 700 }
  }
}
```

(Values are illustrative.)

### Operations

| Operation | Meaning | Project example |
|---|---|---|
| `set(ref, value)` | Replace the value at a path | Kiosk: `set(ref(db, "lastDetected/check"), true)` |
| `update(values)` | Change only the given children | Login sync: `lastDetectedRef.update(lastDetected)` (keeps `check`) |
| `get` / `once('value')` | Read once | Logout sync polling |
| `onValue` / `on('value')` | Listen for changes | Kiosk listening to `/solve` |
| Device `getBool` / `setFloat` | REST-style read/write from the ESP8266 | Firmware polls `check` every loop |

### Listening vs polling

- The **kiosk** uses a listener: Firebase pushes changes to it.
- The **firmware** polls: it asks for `/lastDetected/check` on every loop (about every 1.5 s).

### Security rules

Firebase decides who can read/write each path using **security rules** written in the Firebase console. Our repository contains no rules file, and the browser apps write **without signing in**, so the rules in use are **unverified**. Properly locked rules are essential before real use ([Security Policy](../../SECURITY.md)).

## 5. How Does It Communicate with Other Components?

All four programs connect to Firebase over the internet (HTTPS/WebSocket via the SDKs). They never talk to each other directly for the device workflow. The two handshake flags are `/solve` and `/lastDetected/check` ([Architecture](../architecture/ARCHITECTURE.md#5-the-two-firebase-handshake-flags)).

## 6. Why Did We Select It?

- Ready-made ESP8266 library.
- Real-time listeners in the browser with very little code.
- Free tier suitable for a prototype; no server to maintain.

## 7. Alternatives

| Alternative | Pros | Cons |
|---|---|---|
| **MQTT** (e.g. Mosquitto broker) | Lightweight, designed for IoT, publish/subscribe | Needs a broker; data not stored by default |
| **WebSockets** on our Node backend | Full control; one database | More code; device needs a WebSocket client |
| **HTTP polling** to our backend | Simple | Slower, more requests |
| **Cloud Firestore** | Richer queries | Heavier for a tiny device |

## 8. Advantages

- Instant updates to listeners.
- Simple JSON model.
- Works from microcontrollers, browsers and servers.

## 9. Disadvantages

- A second database to keep in sync with MongoDB.
- Weak structure: any client can write any shape.
- Security depends entirely on correctly written rules.
- Our design uses one global `/lastDetected`, which allows only one session at a time.

## 10. Practical Example from Our Project

**Kiosk opens the lid** (`Protected.jsx`):

```js
const checkRef = ref(database, "lastDetected/check");
set(checkRef, true);   // device sees true → opens lid, weighs "before"
```

**Device reacts** (`Sem5_Edai2.ino`):

```cpp
if (Firebase.getBool(firebaseData, "/lastDetected/check")) {
  bool check = firebaseData.boolData();
  if (check != lastCheck) { /* open or close lid and weigh */ }
}
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What is Firebase RTDB? | A cloud JSON database that pushes changes to listeners in real time |
| Why Firebase and not just MongoDB? | The device needs a simple real-time channel; MongoDB is our permanent store |
| `set` vs `update`? | `set` replaces everything at the path; `update` changes only listed children |
| How does the ESP8266 know when to open the lid? | It polls `/lastDetected/check` and acts when the value changes |
| What are Firebase security rules? | Server-side rules that decide who can read/write each path |
| What is a weakness of your Firebase design? | Single global session node; rules unverified; sync relies on timing |
| Why not MQTT? | MQTT would need a broker and storage; Firebase gave storage and real-time updates together |
