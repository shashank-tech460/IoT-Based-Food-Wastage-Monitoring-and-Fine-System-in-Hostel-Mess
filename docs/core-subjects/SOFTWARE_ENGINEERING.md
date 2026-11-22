# Software Engineering in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Testing](../guides/TESTING.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#6-software-engineering)

This page connects software-engineering practice to the real code. It links to detailed pages instead of repeating them.

---

## 1. Modular Architecture and Separation of Concerns

**Simple:** split the system so each part has one clear job.

| Level | Separation | Status |
|---|---|---|
| System | Five programs: firmware, main backend, main frontend, face kiosk, face server ([Architecture](../architecture/ARCHITECTURE.md#2-the-five-programs)) | Directly implemented |
| Backend | `routes/` (URLs) → `middleware/` (auth) → `controllers/` (logic) → `models/` (data); `utils/` and `services/` for sync and processing | Directly implemented |
| Frontend | `pages/` (screens), `components/` (`ProtectedRoute`), `context/` (auth state), `services/` (Firebase access), `config/` | Directly implemented |
| Data | MongoDB = permanent record; Firebase = live session | Directly implemented |

**Where separation is weaker:**

| Issue | Evidence |
|---|---|
| One controller does too much | `authController.js` handles sign-up, login, students, deletion, waste, fines, warnings and analytics |
| Logic in a route file | `routes/userAggregates.js` contains business logic directly |
| Duplicated code | `initializeFirebase()` exists in three files with different behaviour |
| Same rule in three places | Fine logic in firmware, backend processor and frontend service ([Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md)) |

## 2. Frontend/Backend Separation and API Design

| Practice | In the project | Status |
|---|---|---|
| Frontend talks to backend only through HTTP JSON APIs | Axios calls to `/api/...` | Directly implemented |
| Resource-style URLs | `/api/auth/students/:studentId`, `/api/complaints/:id/status` | Directly implemented |
| Action-style endpoints | `/markPaid`, `/sendWarning`, `/api/sync/login` | Directly implemented |
| Consistent error shape | Mostly `{ message }`; sync uses `{ success, message, error }`; images use `{ error }` | Partially demonstrated |
| API versioning (`/api/v1`) | — | Not found in implementation |
| API documentation | Written now in [API Documentation](../api/API_DOCUMENTATION.md) | Documentation only |

## 3. Authentication and Authorization

| Concept | Implementation | Status |
|---|---|---|
| Authentication | bcrypt password check + JWT (`authController.js`, `generateToken.js`) | Directly implemented |
| Token verification | `protect` middleware | Directly implemented |
| Authorization (role) | Admin role checked only in complaint list and status update | Partially demonstrated |
| Client-side route guard | `ProtectedRoute` | Directly implemented (not a security boundary) |

Explained in [Authentication: JWT and bcrypt](../learning/09_AUTHENTICATION_JWT_BCRYPT.md). Risks: [Security Policy](../../SECURITY.md).

## 4. Input Validation

| Layer | Examples | Status |
|---|---|---|
| Browser | `required`, `type="email"`, `min`, `maxLength` on forms | Directly implemented |
| Controller | Required fields, password length ≥ 8, allowed complaint status values, `studentId` required for sync | Directly implemented |
| Upload | Images only, 5 MB limit (main backend) | Directly implemented |
| Schema | Mongoose `required`, `enum`, `maxlength`, `unique` | Directly implemented |
| Numeric validation | `wasteAmount`, `fineAmount`, `year`, `month` are not type-checked | Not found in implementation |
| Validation library (Joi, Zod, express-validator) | — | Not found in implementation |

## 5. Error Handling

| Pattern | Example | Status |
|---|---|---|
| `try/catch` in every controller returning 500 | `authController.js` | Directly implemented |
| Fail fast on bad configuration | Exit if MongoDB connection fails | Directly implemented |
| Graceful degradation | Sign-up continues if photo upload fails | Directly implemented |
| Result objects instead of exceptions | `syncLogin`/`syncLogout` return `{ success, error }` | Directly implemented |
| Silent failures | Skipped photos, dashboard mock data, ignored firmware write failures | Directly implemented (anti-pattern) |
| Central Express error middleware | — | Not found in implementation |

More: [Error Handling and System Design](../learning/13_ERROR_HANDLING_AND_SYSTEM_DESIGN.md).

## 6. Logging and Debugging

| Tool | Where | Status |
|---|---|---|
| `console.log` / `console.error` with emoji markers (✅ ❌ ⚠️) | Backend, sync, processor | Directly implemented |
| Serial monitor at 115200 baud | Firmware prints distance, weights and state changes | Directly implemented |
| Firebase console | Watch `/solve`, `/lastDetected` live | Used through a service |
| Structured logging library, log levels, log files | — | Not found in implementation |

Debugging walkthroughs: [Challenges and Solutions § 10](../interview/CHALLENGES_AND_SOLUTIONS.md#10-debugging-examples-you-can-explain).

## 7. Testing

| Kind | Status |
|---|---|
| Unit tests | Not found in implementation |
| Integration/API tests | Not found in implementation |
| Manual scripts named "test" (write to live data, no assertions) | Directly implemented |
| Linting configuration | Present for both frontends (`eslint`) |
| Continuous integration | Not found in implementation |

Details and a manual checklist: [Testing](../guides/TESTING.md).

## 8. Configuration Management

| Practice | Evidence | Status |
|---|---|---|
| Environment variables via `dotenv` | `MONGO_URI`, `JWT_SECRET`, `FIREBASE_SERVICE_ACCOUNT` | Directly implemented |
| Template file | `edai2/Backend/.env.example` | Directly implemented |
| `.env` ignored by Git | Root `.gitignore` | Directly implemented |
| Hard-coded configuration | Firmware credentials, kiosk `http://localhost:5000`, Firebase web config | Directly implemented (anti-pattern) |
| Inconsistent names | `.env.example` vs code expectations ([Setup Guide](../guides/SETUP_GUIDE.md#4-environment-variables)) | Partially demonstrated |

## 9. Security Engineering

Covered at category level in [Security Policy](../../SECURITY.md). Key engineering lessons from the code:

| Lesson | Evidence |
|---|---|
| Apply authorization on the server, for every route | Several admin routes registered without `protect` |
| Never trust client-supplied roles | Sign-up accepts `role` |
| Never return secrets in responses | Two routes return full user documents |
| Keep secrets out of source control | Firmware configuration in the sketch |
| Remove migration shortcuts | Plaintext-password fallback in login |

## 10. Version Control

| Practice | Evidence | Status |
|---|---|---|
| Git repository on GitHub | Single `main` branch | Directly implemented |
| Commit history | One "Initial commit" containing the whole project | Partially demonstrated |
| `.gitignore` | Ignores `node_modules`, `.env`, build output; the uploads rule uses the wrong path | Partially demonstrated |
| Branching, pull requests, code review | — | Not found in implementation |
| Sensitive data in history | Not removed (history is unchanged by decision) | Known limitation |

## 11. Maintainability

| Helps maintainability | Hurts maintainability |
|---|---|
| Clear folder structure | Duplicated Firebase initialisation |
| Small, focused utility functions (`safeNum`, `normalizeMonthFromLastDetected`) | Large controller file |
| Readable variable names and comments in sync code | Unused files, functions and dependencies ([list](../technical/MODULE_DOCUMENTATION.md#5-unused-or-leftover-code)) |
| Schema defaults and validation | Two React versions and two Tailwind versions to maintain |

## 12. Integration Challenges

| Challenge | Engineering response in code | See |
|---|---|---|
| Device and backend timing | Wait + poll in logout sync | [Hardware–Software Integration](../learning/12_HARDWARE_SOFTWARE_INTEGRATION.md) |
| Two databases | Login/logout sync functions | [Database Design § 4](../database/DATABASE_DESIGN.md#4-how-mongodb-and-firebase-stay-in-sync) |
| Two servers sharing photos | Same GridFS bucket and metadata key | [Setup Guide](../guides/SETUP_GUIDE.md#4-environment-variables) |
| Reusing an open-source template | Added server, Firebase and sync to an MIT-licensed base | [Face Recognition § 2](../technical/FACE_RECOGNITION.md#2-origin-of-the-code) |

## 13. Development Model

The repository does not record the development process (no issues, branches or milestones). Describe your actual process in interviews from your own experience; do not invent one.
