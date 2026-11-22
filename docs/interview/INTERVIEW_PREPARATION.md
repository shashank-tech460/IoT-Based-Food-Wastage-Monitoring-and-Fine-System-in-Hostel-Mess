# Interview Preparation

> **Related documents:** [Project Explanation](PROJECT_EXPLANATION.md) · [Technical Questions](TECHNICAL_QUESTIONS.md) · [Viva Preparation](VIVA_PREPARATION.md) · [Technology Why and Why Not](TECHNOLOGY_WHY_AND_WHY_NOT.md) · [Challenges and Solutions](CHALLENGES_AND_SOLUTIONS.md)

---

## 1. How to Use These Documents

| Time before interview | Read |
|---|---|
| 1 week | [Learning Path](../learning/README.md) (one guide per day) |
| 3 days | [Architecture](../architecture/ARCHITECTURE.md), [Data Flow](../architecture/DATA_FLOW.md), [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md) |
| 2 days | [Technical Questions](TECHNICAL_QUESTIONS.md), [Technology Why and Why Not](TECHNOLOGY_WHY_AND_WHY_NOT.md), [Core-Subject Interview Questions](../core-subjects/CORE_SUBJECT_INTERVIEW_QUESTIONS.md) (OOPS, DBMS, OS, CN, DSA, SE) |
| 1 day | [Project Explanation](PROJECT_EXPLANATION.md) (practise aloud), [Challenges and Solutions](CHALLENGES_AND_SOLUTIONS.md) |
| Morning of | Your 30-second introduction and the architecture drawing |

## 2. What Interviewers Usually Look For

| They want to see | How to show it with this project |
|---|---|
| You understand the whole system | Explain the five programs and the two Firebase flags clearly |
| You understand trade-offs | Explain why Firebase **and** MongoDB, and the cost of that choice |
| You can debug | Use examples from [Challenges and Solutions](CHALLENGES_AND_SOLUTIONS.md) |
| You are honest | Name the limitations before they find them |
| You can improve it | Give a prioritised plan (security → session model → single fine logic) |

## 3. Key Facts to Memorise

| Fact | Value | Source |
|---|---|---|
| Microcontroller | ESP8266 | firmware |
| Weight sensor | Load cell + HX711, calibration factor −236 | `Sem5_Edai2.ino` 108 |
| Hand detection distance | < 10 cm | line 165 |
| Lid positions | 0° (open in code comments), 180° (close) | lines 196, 207 |
| Fine formula (active) | `(waste − threshold) × 10`, per disposal, only above threshold | line 244 |
| Face models | SSD MobileNet v1, 68 landmarks, recognition net (128-D) | `Login.jsx` 37–39 |
| Match threshold | Euclidean distance 0.6 (library default) | face-api.js |
| Logout sync wait | 6 000 ms + up to 5 polls × 1 000 ms | `syncLogout.js` |
| Ports | Backend 5000 · portal 5175 · kiosk 5173 · face server 5174 | config files |
| Databases | MongoDB (permanent) + Firebase RTDB (live) | — |
| Password hashing | bcrypt, cost 10 | `authController.js` 70 |
| Token | JWT `{ id, role }`, default expiry 1 day | `generateToken.js` |

## 4. How to Discuss Limitations

Use the pattern **"What → Why → Fix"**:

> "Our logout sync waits about six seconds before reading the device's result (**what**), because the device has no way to say 'I am done' (**why**). I would add a status flag that the device sets after writing the weight, and have the backend listen for it (**fix**)."

Limitations to be ready for:

| Topic | One-line answer |
|---|---|
| Security | "Server-side authorization is incomplete on some routes; that is the first thing I would fix." |
| Single session | "There is one global session node, so only one bin at a time; per-device nodes would solve it." |
| Face spoofing | "No liveness detection; I would add blink or depth checks." |
| Three fine formulas | "Only the firmware one is active; I would move it to the backend as the single source of truth." |
| Units | "The admin page says grams and the student page says kg; it needs calibration with a known weight." |
| Tests | "No automated tests yet; I would start with API tests using an in-memory MongoDB." |

## 5. Questions You May Be Asked About Yourself

| Question | Guidance |
|---|---|
| "What was your role?" | Answer only from your confirmed contribution ([template](PROJECT_EXPLANATION.md#6-my-contribution)) |
| "What was the hardest part?" | Pick one real challenge from [Challenges and Solutions](CHALLENGES_AND_SOLUTIONS.md) |
| "What did you learn?" | Integration timing, authentication vs authorization, calibration |
| "What would you do differently?" | Design the session model and security first |

## 6. Questions to Ask the Interviewer

- "How does your team handle communication between devices and backend services?"
- "What testing practices do you use for hardware-dependent code?"
- "How do you approach security reviews for new APIs?"

## 7. Common Mistakes to Avoid

| Mistake | Instead |
|---|---|
| Saying "the backend calculates the fine" | The **ESP8266** calculates the active fine |
| Saying "students log in with their face" | Face recognition is at the **bin**; the portal uses e-mail and password |
| Claiming "real-time dashboard" | The dashboard loads data when the page opens |
| Claiming tests passed | There are no automated tests |
| Naming sensor models not in the code | Say "ultrasonic sensor" and "servo motor" unless you have confirmed the exact models |
