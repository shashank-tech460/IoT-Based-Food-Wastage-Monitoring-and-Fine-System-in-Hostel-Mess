# 08 · REST API Design

> **Level:** 🟡 Intermediate · **Previous:** [07 MongoDB](07_MONGODB_MONGOOSE_GRIDFS.md) · **Next:** [09 Authentication](09_AUTHENTICATION_JWT_BCRYPT.md) · **Project doc:** [API Documentation](../api/API_DOCUMENTATION.md)

---

## 1. What Is It?

A **REST API** is a way for programs to talk over HTTP. Each **resource** (students, complaints) has a URL, and the **HTTP method** says what to do with it.

## 2. Why Do We Need It?

The React portal and the face kiosk need a clear, standard way to ask the backend for data and send changes.

## 3. Where Is It Used in Our Project?

All routes under `/api/...` in the main backend and face server. Full list: [API Documentation](../api/API_DOCUMENTATION.md).

## 4. How Does It Work?

### HTTP methods

| Method | Meaning | Project example |
|---|---|---|
| GET | Read | `GET /api/auth/students` |
| POST | Create / perform an action | `POST /api/complaints` |
| PUT | Replace / update | `PUT /api/auth/students/:id/markPaid` |
| PATCH | Partly update | `PATCH /api/complaints/:id/status` |
| DELETE | Remove | `DELETE /api/auth/students/:id` |

### Status codes used in our backend

| Code | Meaning | Example |
|---|---|---|
| 200 | OK | Login successful |
| 201 | Created | Sign-up, new complaint |
| 400 | Bad request | Missing fields, invalid status |
| 401 | Unauthorized | Missing/invalid token, wrong password |
| 403 | Forbidden | Non-admin listing complaints |
| 404 | Not found | Student not found |
| 500 | Server error | Unexpected exception |

### Request body formats

| Format | Used for |
|---|---|
| `application/json` | Most requests |
| `multipart/form-data` | Sign-up with photo (parsed by **multer**) |

### Vite proxy

The frontend calls `/api/...` on its own port (5175). Vite forwards these calls to `http://localhost:5000`. This avoids hard-coding the backend URL in the frontend code and avoids browser CORS issues during development.

## 5. How Does It Communicate with Other Components?

Axios (main frontend) and `fetch` (face kiosk) send HTTP requests; Express routes them to controllers; controllers use MongoDB/Firebase; responses return JSON.

## 6. Why Did We Select It?

REST is simple, widely understood and works with any client.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| GraphQL | Client chooses fields; more setup |
| WebSockets | Two-way real-time; overkill for CRUD |
| gRPC | Fast binary protocol; not browser-friendly without extra tools |

## 8. Advantages

Simple, stateless, cache-friendly, tool support everywhere.

## 9. Disadvantages

Several requests may be needed for one screen; no built-in real-time updates; consistency of naming and security depends on discipline.

## 10. Practical Example from Our Project

```js
// edai2/frontend/src/pages/Admin/ComplaintsDoubts.jsx
await axios.patch(`/api/complaints/${id}/status`, { status: next });
```

```js
// edai2/Backend/controllers/complaintController.js
const allowed = ["pending", "in_progress", "resolved"];
if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });
```

Design note: some routes in this project are action-style (`/markPaid`, `/sendWarning`) rather than pure resources. This is common in practice.

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What makes an API RESTful? | Resources with URLs, standard methods, stateless requests |
| PUT vs PATCH? | PUT replaces/updates fully; PATCH updates part |
| 401 vs 403? | 401 = not authenticated; 403 = authenticated but not allowed |
| What is multer? | Express middleware that parses file uploads |
| Why use a Vite proxy? | Same-origin calls in development; no hard-coded backend URL |
| What is CORS? | Browser rule that blocks cross-origin requests unless the server allows them |
