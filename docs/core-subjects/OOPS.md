# Object-Oriented Programming (OOPS) in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Module Documentation](../technical/MODULE_DOCUMENTATION.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#1-oops)

---

## 1. The Honest Starting Point

Interviewers often ask *"Where have you used OOPS?"*. The truthful answer for this project is:

> **"We did not write our own classes. The project is written mostly in a functional and modular style: Express route handlers, React function components and plain modules. We *use* objects created from library classes, for example `Servo` and `HX711` in the firmware, `MongoClient` and `GridFSBucket` in Node.js, and Mongoose models. OOP ideas such as encapsulation and abstraction appear through modules and functions rather than through custom classes."**

This is a strong answer because it is accurate and shows you understand the difference between *using objects* and *designing with classes*.

### Verification

A search of all project source files (`edai2/Backend`, `edai2/frontend/src`, `react-face-auth-master/src`, `react-face-auth-master/server`, `Sem5_Edai2`) found:

| Search | Result |
|---|---|
| `class` declarations written by the team | **None** |
| `extends` (inheritance) | **None** |
| `new X(...)` with library classes | Yes: `MongoClient`, `GridFSBucket`, `ObjectId`, `Date`, `Promise`, `FormData`, `Blob`, `Error`, `User` (Mongoose model) |
| C++ objects from library classes (firmware) | Yes: `Servo myServo`, `HX711 scale`, `FirebaseData`, `FirebaseConfig`, `FirebaseAuth` |

### JavaScript objects vs object-oriented programming

| | JavaScript object literal | Object-oriented design |
|---|---|---|
| What it is | A collection of key–value pairs: `{ year: 2025, month: 6 }` | Modelling a problem with classes that bundle data and behaviour, then using encapsulation, inheritance and polymorphism |
| In this project | Used everywhere (request bodies, Firebase payloads, `monthlyData` entries) | Not used as a design approach by the team |

Using `{ ... }` objects is **not** by itself "using OOPS".

---

## 2. Concept-by-Concept Review

### 2.1 Class and object

**Simple:** a class is a blueprint; an object is a thing built from the blueprint.

| Where | Example | Status |
|---|---|---|
| Firmware | `Servo myServo;` `HX711 scale;` (`Sem5_Edai2.ino` lines 29, 46) are objects of library classes | **Used through a library** |
| Backend | `new MongoClient(uri)`, `new GridFSBucket(db, { bucketName: 'images' })` (`config/gridfs.js` lines 9, 12) | **Used through a library** |
| Backend | `mongoose.model("User", userSchema)` returns a model class; `new User(studentData)` creates a document object (`seedData.js` line 187) | **Used through a library** |
| Team-written classes | — | **Not found in implementation** |

**How to answer:** "The firmware creates `Servo` and `HX711` objects and calls their methods, like `myServo.write(180)` and `scale.get_units(10)`. Those classes come from Arduino libraries; we used them, we did not write them."

### 2.2 Constructor and methods

**Simple:** a constructor builds and prepares a new object; methods are the actions an object can do.

| Example | Source | Status |
|---|---|---|
| `new GridFSBucket(db, { bucketName: 'images' })` (constructor with arguments) | `config/gridfs.js` line 12 | Used through a library |
| `scale.begin(...)`, `scale.set_scale(-236)`, `scale.tare()`, `scale.get_units(10)` | `Sem5_Edai2.ino` lines 93, 108, 109, 199 | Used through a library |
| `user.save()` (instance method on a Mongoose document) | `utils/syncLogout.js` line 203 | Used through a library |
| A constructor written by the team | — | Not found |

### 2.3 Encapsulation

**Simple:** keep data private and allow access only through chosen functions.

**In Smart Sentinel (module-level, not class-level):** [`edai2/Backend/config/gridfs.js`](../../edai2/Backend/config/gridfs.js) keeps `client` and `bucket` as private module variables. Other files can only reach them through exported functions:

```js
let client;
let bucket;                                  // not exported: private to this module

export function getBucket() {
  if (!bucket) throw new Error('GridFS bucket not initialized');
  return bucket;
}
export async function uploadFromBuffer(filename, buffer, contentType, metadata = {}) { ... }
export function downloadStreamById(id) { ... }
```

The same pattern is used for `firebaseApp` in `utils/syncLogin.js`, `utils/syncLogout.js` and `services/firebaseWasteProcessor.js`.

| Status | **Partially demonstrated** (encapsulation through ES module scope, not through classes with private fields) |
|---|---|

**How to answer:** "Our GridFS module hides the database client and bucket as private variables and exposes only upload and download functions. This is encapsulation at module level."

**Advanced:** ES modules give each file its own scope; anything not exported is unreachable from outside, which works like a private field. A class-based version could use `#bucket` private fields.

### 2.4 Abstraction

**Simple:** show *what* something does and hide *how* it does it.

| Example | What callers see | What is hidden | Source |
|---|---|---|---|
| `syncLogin(studentId)` | One function call returning `{ success }` | Firebase initialisation, MongoDB lookup, month creation, Firebase `update()` | `utils/syncLogin.js` |
| `protect` middleware | `router.get("/profile", protect, getProfile)` | Header parsing and JWT verification | `middleware/authMiddleware.js` |
| `firebaseService.setThreshold(value)` | One call from the Threshold page | Two Firebase writes | `frontend/src/services/firebaseService.js` |
| `scale.get_units(10)` | A weight value | HX711 bit-level protocol, averaging, tare and scale maths | HX711 library |

| Status | **Partially demonstrated** (functional abstraction) |
|---|---|

### 2.5 Inheritance

**Simple:** a child class reuses and extends a parent class.

| Status | **Not found in implementation** |
|---|---|

No `class ... extends ...` exists. React components in both apps are **function components**, not class components. Libraries may use inheritance internally, but the project code does not.

**How to answer:** "We did not use inheritance. Where we needed reuse we used shared functions and component composition instead."

### 2.6 Polymorphism

**Simple:** one interface, many forms (for example, a method that behaves differently depending on the object).

| Status | **Not found in implementation** |
|---|---|

There is no method overriding or overloading written by the team. (C++ libraries such as `Serial.print` provide overloaded versions for different types, which the firmware *calls*, for example `Serial.println(scale.get_units(5), 1)` on line 106. That is a library feature, not project design.)

### 2.7 Composition

**Simple:** build something bigger by combining smaller parts ("has-a" instead of "is-a").

| Example | Type | Source | Status |
|---|---|---|---|
| `AdminLayout` = `AdminSidebar` + `<Outlet/>` (the current page) | React component composition | `frontend/src/pages/Admin/AdminLayout.jsx` | **Directly implemented** (component composition) |
| A `User` document **has** an array of `monthlyData` sub-documents | Data composition (embedding) | `models/User.js` | **Directly implemented** (data modelling) |
| Express app composed of routers, which are composed of middleware and handlers | Function composition | `server.js`, `routes/*.js` | **Directly implemented** |

```jsx
// edai2/frontend/src/pages/Admin/AdminLayout.jsx
const AdminLayout = () => (
  <div>
    <AdminSidebar/>
    <div><Outlet/></div>
  </div>
);
```

**How to answer:** "Composition is the closest OOP idea we really used. The admin layout is built from a sidebar component plus whichever page is active, and each user document contains its monthly data."

### 2.8 Modularity

**Simple:** split a program into separate files that each do one job.

| Example | Source | Status |
|---|---|---|
| Backend split into `routes/`, `controllers/`, `models/`, `middleware/`, `utils/`, `services/`, `config/` | `edai2/Backend/` | **Directly implemented** |
| Frontend split into `pages/`, `components/`, `context/`, `services/`, `config/` | `edai2/frontend/src/` | **Directly implemented** |
| Five separate programs | repository root | **Directly implemented** |

See [Software Engineering](SOFTWARE_ENGINEERING.md#1-modular-architecture-and-separation-of-concerns).

### 2.9 SOLID principles

| Principle | Observation in the code | Status |
|---|---|---|
| **S**ingle responsibility | Routes map URLs; controllers hold logic; models define data. But `authController.js` handles sign-up, students, fines, warnings *and* analytics | Partially demonstrated |
| **O**pen/closed | No extension points designed | Theoretical relevance only |
| **L**iskov substitution | No inheritance | Not found in implementation |
| **I**nterface segregation | No interfaces (JavaScript) | Theoretical relevance only |
| **D**ependency inversion | Modules import concrete dependencies directly (e.g. `User` model, `firebase-admin`) | Not found in implementation |

A real code smell found: `initializeFirebase()` is written **three times** (`utils/syncLogin.js` line 19, `utils/syncLogout.js` line 19, `services/firebaseWasteProcessor.js` line 7) with different credential handling. A single shared module would follow DRY and single-responsibility better.

---

## 3. Summary Table

| Concept | Status | Best example |
|---|---|---|
| Class / object | Used through a library | `Servo`, `HX711`, `MongoClient`, Mongoose `User` |
| Constructor / methods | Used through a library | `new GridFSBucket(...)`, `scale.get_units(10)` |
| Encapsulation | Partially demonstrated | Private module variables in `config/gridfs.js` |
| Abstraction | Partially demonstrated | `syncLogin()`, `protect` |
| Inheritance | Not found in implementation | — |
| Polymorphism | Not found in implementation | — |
| Composition | Directly implemented | `AdminLayout`, embedded `monthlyData` |
| Modularity | Directly implemented | Backend folder structure |
| SOLID | Partially / not found | See table above |

## 4. If the Interviewer Insists on a Class

You can explain how you **would** apply OOP, clearly labelled as a design idea:

> "If I refactored the firmware, I would create a `SmartBin` class with private members for the scale, servo and LEDs, and methods like `openLid()`, `measureWeight()` and `calculateFine()`. That would encapsulate the hardware state that is currently in global variables like `initialWeight` and `lastCheck`."

This is a proposal, not existing code.
