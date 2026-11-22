# 06 · Node.js and Express

> **Level:** 🟡 Intermediate · **Previous:** [05 Firebase RTDB](05_FIREBASE_REALTIME_DATABASE.md) · **Next:** [07 MongoDB](07_MONGODB_MONGOOSE_GRIDFS.md) · **Project docs:** [Module Documentation](../technical/MODULE_DOCUMENTATION.md#1-main-backend-edai2backend), [API](../api/API_DOCUMENTATION.md)

---

## 1. What Is It?

- **Node.js** runs JavaScript outside the browser, on a server.
- **Express** is a small framework on top of Node.js for building web servers and REST APIs: you define routes such as `POST /api/auth/login` and the function that handles each one.

## 2. Why Do We Need It?

The web portal needs a server to log users in, store students and fines in MongoDB, and copy session data between Firebase and MongoDB.

## 3. Where Is It Used in Our Project?

| Server | Folder | Module style |
|---|---|---|
| Main backend (Express 5.1.0) | [`edai2/Backend/`](../../edai2/Backend/) | ES modules (`import`) |
| Face server (Express 5.1.0) | [`react-face-auth-master/server/`](../../react-face-auth-master/server/) | CommonJS (`require`) |

## 4. How Does It Work?

### The event loop (simple idea)

Node.js runs your code on **one thread**. Slow work (database queries, network calls) is started and Node moves on; when the result is ready, a callback or `await` continues. This lets one server handle many requests without waiting idle.

### Request pipeline in Express

```text
HTTP request
  → app-level middleware (cors, express.json)
  → router (e.g. /api/auth)
  → route middleware (e.g. protect, multer)
  → controller function
  → res.status(...).json(...)
```

### Our backend's structure

| Layer | Example |
|---|---|
| Entry | `server.js`: creates `app`, adds middleware, mounts routers, starts listening |
| Router | `routes/authRoutes.js`: `router.post("/login", login)` |
| Middleware | `middleware/authMiddleware.js`: `protect` checks the JWT |
| Controller | `controllers/authController.js`: `login`, `signup`, ... |
| Model | `models/User.js` (Mongoose) |
| Config | `.env` loaded by `dotenv` |

## 5. How Does It Communicate with Other Components?

| With | How |
|---|---|
| Main frontend | HTTP JSON (via the Vite proxy) |
| Face kiosk | HTTP `fetch` to `localhost:5000` |
| MongoDB | Mongoose and the native driver |
| Firebase | firebase-admin SDK |

## 6. Why Did We Select It?

JavaScript on both frontend and backend; huge package ecosystem (bcrypt, JWT, multer, firebase-admin); quick to build REST APIs.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Python (Flask/Django/FastAPI) | Popular; would also suit face recognition in Python |
| Java Spring Boot | Robust, more boilerplate |
| Firebase Cloud Functions only | No separate server, but less control and MongoDB access is awkward |

## 8. Advantages

- One language across the stack.
- Non-blocking I/O suits many small requests.
- Simple, minimal framework.

## 9. Disadvantages

- CPU-heavy work blocks the single thread.
- Express gives little structure; security (auth on every route, validation) must be added by hand. Our backend shows this: several routes were left without `protect`.

## 10. Practical Example from Our Project

```js
// server.js
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);

// routes/complaintRoutes.js
router.post("/public", createPublicComplaint);   // no auth (public form)
router.post("/", protect, createComplaint);      // JWT required
router.get("/", protect, listComplaints);        // JWT + admin check inside
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What is Node.js? | A JavaScript runtime for servers based on the V8 engine |
| What is the event loop? | The mechanism that lets single-threaded Node handle async work |
| What is middleware in Express? | A function `(req, res, next)` that runs before the handler |
| How does your backend check login? | `protect` middleware verifies the Bearer JWT and sets `req.user` |
| Why `express.json()`? | To parse JSON request bodies into `req.body` |
| What does `cors()` do? | Allows browsers on other origins to call the API (ours allows all origins) |
| ES modules vs CommonJS? | `import/export` vs `require/module.exports`; the main backend uses ES modules, the face server CommonJS |
