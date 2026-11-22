# Waste and Fine Logic

> **Related documents:** [Firmware](../hardware/FIRMWARE.md) · [Data Flow](../architecture/DATA_FLOW.md) · [Database Design](../database/DATABASE_DESIGN.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md)

This is the most important business rule in Smart Sentinel, and it is also the most confusing part of the code: **fine logic exists in three different places**, but only one of them is active in the normal flow.

---

## 1. Summary of the Three Locations

| # | Location | File | Formula | Active? |
|---|---|---|---|---|
| 1 | ESP8266 firmware | [`Sem5_Edai2/Sem5_Edai2.ino`](../../Sem5_Edai2/Sem5_Edai2.ino) lines 237–248 | Per disposal: `(waste − threshold) × 10`, only if `waste > threshold` | ✅ **Yes**: this is the fine that reaches MongoDB |
| 2 | Backend waste processor | [`edai2/Backend/services/firebaseWasteProcessor.js`](../../edai2/Backend/services/firebaseWasteProcessor.js) lines 73–81 | Per measurement: `(weight − threshold) × 10` | ❌ **Inactive**: it listens to a Firebase path the firmware never writes |
| 3 | Frontend Firebase service | [`edai2/frontend/src/services/firebaseService.js`](../../edai2/frontend/src/services/firebaseService.js) lines 75–133 | Cumulative: `max(0, totalWeight − threshold) × 0.1` | ⚪ **Unused**: no page calls this function |

![Identification and fine generation](../diagrams/png/09-fine-generation.png)

*Figure 1: Identification and fine generation (active path). Source: [`09-fine-generation.svg`](../diagrams/source/09-fine-generation.svg)*

---

## 2. Location 1: ESP8266 Firmware (Active)

### 2.1 Steps

| Step | Action | Line |
|---|---|---|
| 1 | Lid opens → wait 2 s → `initialWeight = get_units(10)` | 196–199 |
| 2 | Lid closes → wait 2 s → `finalWeight = get_units(10)` | 207–211 |
| 3 | `measuredWeight = abs(abs(finalWeight) − abs(initialWeight))` | 214 |
| 4 | Read this month's waste `w` and the threshold from Firebase | 222–231 |
| 5 | Write `month/waste = measuredWeight + w` | 233 |
| 6 | Read this month's pending fines | 237–241 |
| 7 | If `measuredWeight > threshold`: write `month/finesPending = (measuredWeight − threshold) × 10 + pendingFines` | 244–247 |

### 2.2 Worked example (fictional numbers)

Assume the threshold is **100** and the student's month so far has waste = 300 and finesPending = 200.

| Quantity | Value |
|---|---|
| Initial weight (lid open) | 1 000 |
| Final weight (lid closed) | 1 150 |
| Measured waste | \|1 150 − 1 000\| = **150** |
| New month waste | 300 + 150 = **450** |
| Over threshold? | 150 > 100 → yes |
| Fine for this disposal | (150 − 100) × 10 = **500** |
| New month finesPending | 200 + 500 = **700** |

If the measured waste had been 80, the month waste would still increase by 80, but no fine would be added.

### 2.3 Important properties

- The threshold applies to **each disposal separately**, not to the monthly total.
- The multiplier **10** is fixed in the firmware. Changing it requires re-flashing the ESP8266.
- If the threshold read fails, the code may still use a stale value from the previous Firebase response, because of the stray semicolon on line 228 (see [Firmware bugs](../hardware/FIRMWARE.md#8-known-firmware-bugs)).
- The UI shows fines with the rupee sign (₹). The backend processor's code comment says "₹10 per gram". The firmware itself does not state a currency or unit.

---

## 3. Location 2: Backend Waste Processor (Inactive)

`processWasteAndCalculateFine()` is started in [`server.js`](../../edai2/Backend/server.js) (line 60) and listens to:

```js
db.ref('/lastDetected/month/weight').on('value', ...)   // line 44
```

| Step | Logic | Lines |
|---|---|---|
| 1 | Ignore if `weight` is missing or ≤ 0 | 47–50 |
| 2 | Read the threshold, default **100** | 68–69 |
| 3 | `fine = (weight − threshold) × 10` if above threshold | 74–81 |
| 4 | Add weight to month waste and fine to month pending (in Firebase) | 93–109 |
| 5 | Update `/students/{id}` in Firebase and copy it into MongoDB | 113–159 |
| 6 | Reset `month/weight` to 0 | 162 |

**Why it does not run:** the firmware writes `month/waste` and `month/finesPending`, but **never** `month/weight`. The sync functions write `month.weight` from MongoDB, which is normally 0.

> **Risk:** if `month.weight` ever becomes non-zero (for example through the `/api/users/:id/monthly` route or manual editing), the processor would add that weight and a fine **a second time**, and would overwrite the MongoDB monthly array. This is documented as a known limitation.

---

## 4. Location 3: Frontend Firebase Service (Unused)

`firebaseService.updateStudentWasteData(studentId, weight)`:

- adds the weight to a running total in `/students/{id}/waste`,
- computes `fine = max(0, newTotal − threshold) × 0.1` (comment: "₹0.1 per gram over threshold"),
- writes monthly data to `/students/{id}/monthlyData`.

No component imports or calls this function. It appears to be an earlier design.

---

## 5. Default Threshold Values

| Location | Default when no threshold is stored |
|---|---|
| Firmware | `0` (variable initial value, line 227) |
| Backend processor | `100` |
| Frontend `getThreshold` (shown on the admin page) | `500` |

The admin should always **set the threshold explicitly** on the Threshold page so that all parts read the same stored value.

---

## 6. After the Session: Storing and Paying

| Stage | What happens | Source |
|---|---|---|
| Logout sync | Month values from Firebase replace this month in MongoDB; root totals recalculated | `utils/syncLogout.js` |
| Display | Student Waste page shows pending and paid (`totalFine − pendingFine`) | `pages/Student/Waste.jsx` |
| Payment | Admin marks paid: all months' pending → this month's `finesCollected`; all pending = 0 | `authController.js` `markFineAsPaid` |

## 7. Units (Unverified)

The unit of the weight values is **not verified**.

| Place | Unit shown or implied |
|---|---|
| Firmware | None stated; depends on calibration factor `-236` |
| Admin Threshold page | "grams" |
| Backend processor logs | "g" |
| Student Waste page and admin dashboard | "kg" |
| Resource page "Fine System Implementation" | "₹10.00 per gram" (static text) |

Because the student and admin pages disagree, the actual unit must be confirmed by calibration with a known weight. Until then, this documentation refers to **"weight units"**.

## 8. Score

There is **no code that calculates a score from waste behaviour**. `score` values come only from sample data or defaults (0 in the schema, 100 in some Firebase code) and are averaged across months. The Student Management page labels a score of 75 or more as "Warning", so the default 100 shows students as "Warning". See [Known Limitations](../project/KNOWN_LIMITATIONS.md#4-backend-and-data).
