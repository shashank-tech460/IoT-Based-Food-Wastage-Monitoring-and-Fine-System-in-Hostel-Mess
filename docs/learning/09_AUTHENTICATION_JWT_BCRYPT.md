# 09 · Authentication: JWT and bcrypt

> **Level:** 🟡 Intermediate · **Previous:** [08 REST API](08_REST_API_DESIGN.md) · **Next:** [10 React Frontend](10_REACT_FRONTEND.md) · **Project docs:** [API Authentication](../api/API_DOCUMENTATION.md#11-authentication), [Security Policy](../../SECURITY.md)

---

## 1. What Is It?

| Term | Simple meaning |
|---|---|
| **Authentication** | Proving *who you are* (e-mail + password) |
| **Authorization** | Deciding *what you are allowed to do* (student vs admin) |
| **bcrypt** | An algorithm that turns a password into a one-way **hash** |
| **JWT** | JSON Web Token: a signed string that the client sends with each request to prove its identity |

## 2. Why Do We Need It?

Only registered users should see their data, and only admins should manage students and fines. Passwords must never be stored in readable form.

## 3. Where Is It Used in Our Project?

| Piece | File |
|---|---|
| Hash on sign-up | `authController.js` line 70: `bcrypt.hash(password, 10)` |
| Check on login | `authController.js` line 148: `bcrypt.compare(...)` |
| Create token | `utils/generateToken.js`: `jwt.sign({ id, role }, JWT_SECRET, { expiresIn })` |
| Verify token | `middleware/authMiddleware.js`: `protect` |
| Store token in browser | `frontend/src/context/AuthContext.jsx`: `localStorage` |
| Client route guard | `frontend/src/components/ProtectedRoute.jsx` |

## 4. How Does It Work?

### bcrypt

```text
password + random salt → many rounds of hashing → "$2b$10$...hash..."
```

- **Salt** makes the same password produce different hashes.
- **Cost factor 10** means 2¹⁰ rounds, which is slow on purpose to resist guessing.
- Login re-hashes the entered password with the stored salt and compares.

### JWT structure

```text
header.payload.signature
```

| Part | Content |
|---|---|
| Header | Algorithm (HS256) |
| Payload | `{ id, role, iat, exp }` (readable by anyone, so **no secrets** here) |
| Signature | HMAC of header + payload using `JWT_SECRET` |

The server trusts the payload only if the signature is valid and the token has not expired.

### Login flow in our project

```text
1. POST /api/auth/login {email, password}
2. Server: find user → bcrypt.compare → jwt.sign({id, role})
3. Browser: save token in localStorage; set axios header "Authorization: Bearer <token>"
4. GET /api/auth/profile → protect verifies token → returns user
5. ProtectedRoute shows /Admin or /Student pages based on role
```

## 5. How Does It Communicate with Other Components?

The token travels in the HTTP `Authorization` header from the React app to Express. The backend does not store sessions; it only verifies signatures (stateless).

## 6. Why Did We Select It?

bcrypt is the standard for password hashing in Node.js. JWT fits a stateless REST API and is easy to use from React.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Server sessions + cookies | Easy to revoke; needs session storage |
| Firebase Authentication for users | Managed service; would replace our own login |
| OAuth / college SSO | Better for institutions; more setup |
| Argon2 instead of bcrypt | Newer, memory-hard hashing |

## 8. Advantages

- Passwords stored as hashes.
- Stateless tokens scale easily.
- Role in the token allows quick checks.

## 9. Disadvantages

- Tokens cannot be revoked before they expire (default 1 day).
- `localStorage` can be read by malicious scripts (XSS); HTTP-only cookies are safer.
- **Authorization must be applied on every server route.** Client-side route guards do not protect the API.

## 10. Practical Example and Lessons from Our Project

```js
// middleware/authMiddleware.js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = { id: decoded.id, role: decoded.role };
next();
```

```js
// controllers/complaintController.js (an authorization check)
if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin only" });
```

Lessons visible in this codebase (explained at category level; see [Security Policy](../../SECURITY.md)):

| Lesson | What the code shows |
|---|---|
| Authentication ≠ authorization | `protect` only checks that a token is valid; the admin role is checked in just two handlers |
| Protect every sensitive route | Several admin routes are registered without `protect` |
| Never trust client-chosen roles | Sign-up accepts the `role` field from the request |
| Remove legacy shortcuts | Login still accepts old plaintext passwords and then upgrades them to bcrypt |
| Same error for unknown user and wrong password | Login returns different codes (404 vs 401) |

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| Hashing vs encryption? | Hashing is one-way; encryption can be reversed with a key |
| Why bcrypt and not SHA-256? | bcrypt is slow and salted, designed for passwords |
| What is inside a JWT? | Header, payload (`id`, `role`, expiry), signature |
| Can anyone read a JWT payload? | Yes, it is only Base64-encoded; it is signed, not encrypted |
| Authentication vs authorization? | Who you are vs what you may do |
| Where is the token stored and is that safe? | `localStorage`; convenient but vulnerable to XSS |
| What security gap would you fix first? | Enforce admin authorization on all admin routes |
