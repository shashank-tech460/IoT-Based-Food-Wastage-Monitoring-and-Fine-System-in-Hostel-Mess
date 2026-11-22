# 10 · React Frontend (React, Router, Context, Vite, Tailwind)

> **Level:** 🟡 Intermediate · **Previous:** [09 Authentication](09_AUTHENTICATION_JWT_BCRYPT.md) · **Next:** [11 Face Recognition](11_FACE_RECOGNITION_FACE_API_JS.md) · **Project doc:** [Module Documentation](../technical/MODULE_DOCUMENTATION.md#2-main-frontend-edai2frontend)

---

## 1. What Is It?

| Tool | Simple meaning |
|---|---|
| **React** | A library for building user interfaces from reusable **components** |
| **React Router** | Shows different pages for different URLs without reloading |
| **Context API** | Shares data (like the logged-in user) with all components |
| **Axios** | Makes HTTP requests to the backend |
| **Vite** | A fast development server and build tool |
| **Tailwind CSS** | Styling with small utility classes (`bg-green-600`, `p-6`) |

## 2. Why Do We Need It?

Admins and students need interactive pages: dashboards, forms, tables and charts that update without full page reloads.

## 3. Where Is It Used in Our Project?

| App | React | Router | Vite | Tailwind |
|---|---|---|---|---|
| Main frontend (`edai2/frontend`) | 19.1.1 | 7.8.2 | 7.1.4 | 4.1.13 |
| Face kiosk (`react-face-auth-master`) | 18.2.0 | 6.11.1 | 4.3.5 | 3.3.2 |

## 4. How Does It Work?

### Components and hooks

A component is a function that returns JSX (HTML-like code). **Hooks** add behaviour:

| Hook | Purpose | Project example |
|---|---|---|
| `useState` | Keep a value that, when changed, re-renders | Form fields in `StudentRegistration.jsx` |
| `useEffect` | Run code after render (fetch data, listen to Firebase) | Dashboard fetches analytics on load |
| `useMemo` | Cache a calculated value | Student filters, chart data |
| `useContext` | Read shared data | `useAuth()` |
| `useNavigate`, `useParams` | Router navigation and URL parameters | Student profile page |

### Routing and protection

`App.jsx` defines routes with `createBrowserRouter`. Admin and student routes are wrapped in `ProtectedRoute`, which checks the token and role **in the browser**. (The server must also check; see [Authentication](09_AUTHENTICATION_JWT_BCRYPT.md).)

### Global auth state

`AuthContext` stores the token, loads the profile and provides `login()` and `logout()` to every page.

## 5. How Does It Communicate with Other Components?

| With | How |
|---|---|
| Main backend | Axios → `/api/...` → Vite proxy → port 5000 |
| Firebase | Firebase JS SDK (threshold page) |
| Browser storage | `localStorage` for the token and role |

## 6. Why Did We Select It?

React is the most widely used UI library; Vite starts instantly; Tailwind speeds up styling without writing CSS files.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Angular | Full framework, steeper learning curve |
| Vue | Simpler, smaller ecosystem than React |
| Plain HTML + JavaScript | No build step, but hard to maintain at this size |
| Create React App | Older, slower than Vite |
| Bootstrap | Pre-built components instead of utility classes |

## 8. Advantages

Reusable components, large ecosystem, fast development experience.

## 9. Disadvantages

Client-side only rendering; protection in the browser is not real security; bundles can grow large. In this project, two React apps with different versions must be maintained.

## 10. Practical Example from Our Project

```jsx
// edai2/frontend/src/components/ProtectedRoute.jsx
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
```

```jsx
// edai2/frontend/src/pages/Student/Waste.jsx: calculation in the browser
const pendingFine = user?.pendingFine ?? 0;
const paidFine = (user?.totalFine ?? 0) - pendingFine;
```

Known issues found in the frontend are listed in [Known Limitations](../project/KNOWN_LIMITATIONS.md#5-frontend).

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What is a React component? | A function that returns UI and can hold state |
| `useState` vs `useEffect`? | State storage vs side effects after render |
| What is the Context API used for here? | Sharing the logged-in user and token across pages |
| Is `ProtectedRoute` enough for security? | No, the backend must also check authentication and roles |
| What does the Vite proxy do? | Forwards `/api` calls to the backend during development |
| Why Tailwind? | Fast styling with utility classes; no separate CSS files |
| Why are there two React versions? | The face kiosk comes from a separate template built on React 18 |
