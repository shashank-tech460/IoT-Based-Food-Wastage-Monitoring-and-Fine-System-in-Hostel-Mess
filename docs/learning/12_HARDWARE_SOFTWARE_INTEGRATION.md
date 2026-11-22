# 12 · Hardware–Software Integration

> **Level:** 🔴 Advanced · **Previous:** [11 Face Recognition](11_FACE_RECOGNITION_FACE_API_JS.md) · **Next:** [13 Error Handling and System Design](13_ERROR_HANDLING_AND_SYSTEM_DESIGN.md) · **Project docs:** [Data Flow](../architecture/DATA_FLOW.md), [Architecture](../architecture/ARCHITECTURE.md)

---

## 1. What Is It?

Integration is how the physical device and the software programs **agree on what is happening** and react in the right order.

## 2. Why Do We Need It?

The lid must open only after a face is recognised, the weight must be taken at the right moments, and the result must reach the right student's record.

## 3. Where Is It Used in Our Project?

| Component | Integration role |
|---|---|
| Firmware | Writes `/solve`; reacts to `/lastDetected/check`; writes waste/fines |
| Face kiosk | Reacts to `/solve`; writes `/lastDetected` and `check`; calls backend |
| Backend | Login sync prepares Firebase; logout sync collects results |

## 4. How Does It Work?

### The handshake

![End-to-end sequence](../diagrams/png/10-end-to-end-sequence.png)

*Figure: End-to-end sequence. Source: [`10-end-to-end-sequence.svg`](../diagrams/source/10-end-to-end-sequence.svg)*

```text
Device:  hand detected     → /solve = true
Kiosk:   /solve true       → scan face → /lastDetected = student → sync/login
Kiosk:   protected page    → check = true
Device:  check true        → open lid → weigh BEFORE
Kiosk:   log out           → check = false → sync/logout (waits)
Device:  check false       → close lid → weigh AFTER → write waste and fine
Backend: after the wait    → copy month values into MongoDB
```

### State thinking

| Session state | `/solve` | `check` | Lid |
|---|---|---|---|
| Idle | false | false | closed |
| Scanning | true | false | closed |
| Authenticated | true | **true** | open |
| Ending | true or false | false | closing, weighing |

### Edge-triggered reaction

The firmware stores `lastCheck` and reacts only when `check` **changes**. Without this it would open the lid and weigh on every loop.

## 5. How Does It Communicate?

Only through Firebase (device ↔ kiosk ↔ backend) and HTTP (kiosk → backend). No direct link between the device and the backend.

## 6. Why This Design?

It keeps the device simple (two flags, a few numbers) and lets each program be developed separately.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Device calls the backend REST API directly | Single source of truth; device needs HTTP client code and auth |
| MQTT topics per device | Clear events and acknowledgements; needs a broker |
| Event acknowledgements ("measurement done" flag) | Removes the fixed wait in logout sync |

## 8. Advantages

Loose coupling; any program can restart without breaking the others' code; easy to watch state in the Firebase console.

## 9. Disadvantages: Timing Problems Found in the Code

| Problem | Cause | Effect |
|---|---|---|
| **Race at logout** | Backend waits about 6 s and polls up to 5 s, instead of receiving a "done" signal | If the device is slower, old values are copied |
| **Repeated requests** | Kiosk scan loop continues during the 3-s countdown | Many duplicate Firebase writes and sync calls |
| **Polling delay** | Firmware polls `check` about every 1.5 s plus 2-s servo waits | Noticeable delay in lid response |
| **Single session** | One global `/lastDetected` | A second bin or overlapping users would conflict |
| **Phantom trigger** | No-echo reads as 0 cm | Sessions start without a user |

## 10. Practical Example from Our Project

Logout sync deals with timing by waiting and then polling for a change (`utils/syncLogout.js`):

```js
const baseDelayMs = Number(process.env.SYNC_LOGOUT_DELAY_MS || 6000);
await wait(baseDelayMs);
for (let attempt = 0; attempt < maxAttempts; attempt++) {
  const lastDetected = (await lastDetectedRef.once('value')).val() || {};
  const candidate = normalizeMonthFromLastDetected(lastDetected.month);
  if (changedWaste || changedFines || attempt === maxAttempts - 1) { monthFromLD = candidate; break; }
  await wait(pollIntervalMs);
}
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| How does the device know a student was recognised? | It polls `/lastDetected/check` and opens the lid when it changes to true |
| Why the 6-second delay in logout sync? | To give the device time to close the lid, weigh and write |
| What is a race condition here? | Backend reading Firebase before the device has written the result |
| How would you remove the delay? | Device writes a "measurement complete" flag (or a session id) that the backend listens for |
| Why edge-triggered instead of level-triggered? | To act once per change, not on every loop |
| How would you support multiple bins? | Separate session nodes per device id |
