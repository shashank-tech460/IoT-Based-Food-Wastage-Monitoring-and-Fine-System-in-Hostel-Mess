# 13 · Error Handling and System Design

> **Level:** 🔴 Advanced · **Previous:** [12 Hardware–Software Integration](12_HARDWARE_SOFTWARE_INTEGRATION.md) · **Index:** [Learning Path](README.md) · **Project docs:** [Known Limitations](../project/KNOWN_LIMITATIONS.md), [Future Scope](../project/FUTURE_SCOPE.md)

---

## 1. What Is It?

- **Error handling** is how a system behaves when something goes wrong: a network drop, a bad input, a missing value.
- **System design** is deciding how the parts are arranged so the system is reliable, secure and able to grow.

## 2. Why Do We Need It?

IoT systems fail in many places: sensors, Wi-Fi, cloud, servers, browsers. A good design notices failures, avoids corrupt data and recovers.

## 3. Where Is It Used in Our Project? (Current Behaviour)

| Layer | What the code does on failure | Source |
|---|---|---|
| Firmware: Wi-Fi | Waits forever at start-up | `Sem5_Edai2.ino` 60–63 |
| Firmware: Firebase reads | Usually skips the action; two reads may use stale data | 166, 185, 223, 228 |
| Backend: MongoDB down at start | Logs and exits the process | `config/db.js`, `server.js` |
| Backend: controllers | `try/catch` → 500 JSON with a message | `authController.js` |
| Backend: sync | Returns `{ success: false, error }` → HTTP 400 | `syncController.js` |
| Backend: sign-up photo upload fails | Continues without the photo (logs error) | `authController.js` 80–83 |
| Kiosk: photo without a face | Skips it silently | `Login.jsx` 330–332 |
| Kiosk: backend unreachable | `.catch(() => null)`, continues | `Login.jsx` 258 |
| Frontend: analytics fails | Shows sample data | `Dashboard.jsx` |

## 4. How Does It Work? (Key Concepts)

| Concept | Meaning | Relevance here |
|---|---|---|
| **Fail fast** | Stop early when configuration is wrong | Backend exits without `MONGO_URI` (good) |
| **Graceful degradation** | Keep working with reduced features | Sign-up continues without a photo |
| **Silent failure** | Error hidden from the user | Dashboard sample data, skipped photos (risky) |
| **Idempotency** | Repeating an action has the same effect as doing it once | Repeated sync calls from the kiosk are mostly idempotent, but repeated waste additions would not be |
| **Retry with back-off** | Try again with growing delays | Missing in firmware |
| **Single source of truth** | One place owns each piece of logic | Fine logic exists in three places |
| **Timeouts** | Never wait forever | Missing in `pulseIn` and Wi-Fi connect |

## 5. How Does It Communicate? (Failure Propagation)

```text
Sensor glitch → wrong /solve → kiosk starts scanning → no student → session never completes
Firebase read fails → stale threshold → wrong fine → copied to MongoDB → shown to student
```

One small error can travel through every layer. That is why validation at each boundary matters.

## 6. Design Decisions in This Project

| Decision | Reason | Cost |
|---|---|---|
| Firebase as integration bus | Easy real-time device link | Two databases, sync complexity |
| Fine on device | Works during the session without the backend | Hard to change; duplicated logic |
| Browser face recognition | No ML server | Slow start; no liveness |
| One session node | Simple | No concurrency |

## 7. Alternatives (Improved Design)

| Area | Improved approach |
|---|---|
| Sessions | `/devices/{binId}/sessions/{sessionId}` with status `scanning → open → measuring → done` |
| Fine logic | Device sends raw weights; backend calculates the fine once |
| Sync | Backend listens for `status = done` instead of waiting a fixed time |
| Device robustness | Non-blocking `millis()` timing, Wi-Fi reconnect, offline queue |
| Security | Auth on every route, Firebase rules per device and role, HTTPS |
| Face recognition | Server-side descriptor store, liveness check |

## 8. Advantages of the Current Design

Simple to build and demonstrate; each program can be understood on its own.

## 9. Disadvantages of the Current Design

Fragile timing, single session, silent failures, duplicated logic, security gaps. See [Known Limitations](../project/KNOWN_LIMITATIONS.md).

## 10. Practical Example from Our Project

A good pattern already in the code: the backend checks required fields and returns a clear 400 error.

```js
if (!studentId) {
  return res.status(400).json({ success: false, message: 'Student ID is required' });
}
```

A pattern to improve: the firmware's stray semicolon makes error handling ineffective.

```cpp
if (Firebase.getFloat(firebaseData, "/Threshold/value"));   // ← stray semicolon
{
  threshold = firebaseData.floatData();                    // runs even if the read failed
}
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What happens if Wi-Fi drops during a session? | The device cannot write results; logout sync uses whatever it last read |
| What is a single point of failure here? | Firebase (all coordination) and the one backend computer |
| How would you scale to many bins? | Per-device session nodes, backend-owned fine logic, server-side face descriptors |
| What is idempotency and why does it matter? | Repeating a request should not double-count; important because the kiosk repeats calls |
| What would you redesign first? | Security, then the session model with explicit device acknowledgements |
| How do you avoid silent failures? | Log and show errors; never replace real data with mock data without a visible warning |
