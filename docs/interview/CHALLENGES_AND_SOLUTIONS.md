# Challenges and Solutions

> **Related documents:** [Interview Preparation](INTERVIEW_PREPARATION.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md) · [Data Flow](../architecture/DATA_FLOW.md) · [Hardware–Software Integration](../learning/12_HARDWARE_SOFTWARE_INTEGRATION.md)

> **How to read this page:** each challenge below is **visible in the source code** (a workaround, a comment or a design choice). The page does not claim a development history that has not been confirmed. When you talk about these in an interview, describe what *you* actually experienced.

---

## 1. Device and Cloud Timing (Race at Logout)

| | |
|---|---|
| **Challenge** | When the student logs out, the backend wants to read the new waste and fine, but the device needs time to close the lid (2 s wait), weigh and write to Firebase |
| **Evidence in code** | `syncLogout.js` comment: "Base delay to give hardware … time to close lid, measure weight, and push updates" |
| **Solution in code** | Wait `SYNC_LOGOUT_DELAY_MS` (6 000 ms), then poll up to 5 times until the month values change |
| **Remaining limitation** | Still time-based; a slow device or network can be missed |
| **Better solution** | Device writes a "measurement done" flag or session status; backend listens for it |

## 2. Keeping Two Databases Consistent

| | |
|---|---|
| **Challenge** | Firebase holds the live session; MongoDB holds the permanent record |
| **Solution in code** | **Login sync** copies MongoDB → Firebase so the device adds to the correct monthly totals; **logout sync** copies Firebase → MongoDB and recalculates totals |
| **Remaining limitation** | No transactions; one session at a time; `/students/{id}` in Firebase is never synced |
| **Talking point** | "We learned that every extra data store adds a synchronisation problem." |

## 3. Not Disturbing the Lid Flag During Sync

| | |
|---|---|
| **Challenge** | Login sync writes many fields into `/lastDetected`; overwriting `check` would close or open the lid unexpectedly |
| **Evidence in code** | `syncLogin.js`: "Update lastDetected without touching `check` so React/Arduino control it" |
| **Solution in code** | Use Firebase `update()` (changes only listed fields) instead of `set()` |
| **Talking point** | Difference between `set` and `update` in Firebase |

## 4. Acting Once per State Change on the Device

| | |
|---|---|
| **Challenge** | The firmware loop reads `check` every cycle; acting every time would open the lid and weigh repeatedly |
| **Solution in code** | Remember the previous value in `lastCheck` and act only when it changes (edge-triggered) |
| **Remaining limitation** | Hand detection has no equivalent debounce, so `/solve` can toggle repeatedly |

## 5. Weight Calibration

| | |
|---|---|
| **Challenge** | Raw HX711 numbers mean nothing until converted |
| **Evidence in code** | `scale.set_scale(-236); // Your testing value` and the HX711 example prints in `setup()` |
| **Solution in code** | Fixed calibration factor, tare at power-on, average of 10 readings, before/after difference |
| **Remaining limitation** | Unit not confirmed; fixed factor; absolute values hide sign errors |

## 6. Migrating Plaintext Passwords to bcrypt

| | |
|---|---|
| **Challenge** | Sample users were created with plaintext passwords |
| **Solution in code** | On login, if the stored password does not look like a bcrypt hash, compare directly and then save a bcrypt hash |
| **Remaining limitation** | Keeping the plaintext path is a security weakness; it should be removed once all users are migrated |

## 7. Sharing Photos Between Two Servers

| | |
|---|---|
| **Challenge** | Photos uploaded through the main backend must be visible to the face kiosk's server |
| **Solution in code** | Both use a GridFS bucket named `images` with `metadata.userId = studentId` |
| **Remaining limitation** | Works only when both `.env` files point to the same database |

## 8. Firebase Credential Formats

| | |
|---|---|
| **Challenge** | Firebase Admin needs a service account, which is awkward to put in `.env` |
| **Evidence in code** | `.env.example` shows two options; the waste processor converts `\\n` in the private key |
| **Remaining limitation** | Sync accepts only the full JSON form; the separate-fields form fails |

## 9. Loading the Face Gallery

| | |
|---|---|
| **Challenge** | The kiosk must know every registered face before scanning |
| **Solution in code** | Download all photos from the face server, compute descriptors once per page load, skip photos without a detectable face |
| **Remaining limitation** | Slow with many students; skipped photos are silent |

---

## 10. Debugging Examples You Can Explain

These are realistic debugging walkthroughs based on how the code behaves.

| Symptom | How to investigate | Root cause in code | Fix |
|---|---|---|---|
| Sessions start with nobody near the bin | Watch the serial monitor distance values | `pulseIn` returns 0 on no echo → 0 cm → "hand" | Add a timeout; ignore 0 |
| Waste total jumps to a strange value | Compare `/Second` and `month/waste` in Firebase | Stray semicolon: if the read fails, a stale value from the previous Firebase response may be used | Remove the semicolons |
| Kiosk says "no profile picture" | Open the face server's `/api/users` | Backend and face server use different databases | Same `MONGO_DB` in both `.env` files |
| Backend log shows dozens of sync calls per login | Count requests in the log | Scan interval keeps running during the 3-s countdown | Clear the interval on the first match |
| Monthly waste not updated by "add waste" | Inspect the document after the call | The month object is changed on a different document copy | Update the same document instance |
| Dashboard shows unknown students | Check the browser console | Analytics request failed → mock data shown | Show an error instead of mock data |
