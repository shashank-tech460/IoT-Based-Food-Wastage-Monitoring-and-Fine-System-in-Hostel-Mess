# Data Structures and Algorithms (DSA) in Smart Sentinel

> **Related:** [Core Subjects Map](README.md) · [Face Recognition](../technical/FACE_RECOGNITION.md) · [Core-Subject Interview Questions](CORE_SUBJECT_INTERVIEW_QUESTIONS.md#5-dsa)

Only data structures and algorithms **found in the source code** are described. Complexities are given only where the code makes them clear.

**Symbols used:** *n* = number of students, *m* = months stored per student, *k* = students with waste in a given month, *c* = number of complaints, *L* = number of registered face photos.

---

## 1. Verification Summary

| Search in project source | Count | Notes |
|---|---|---|
| `.map(` | 41 | Transformations |
| `.reduce(` | 37 | Sums and averages |
| `.find(` (array) | 18 | Linear search for a month |
| `.includes(` | 11 | Membership / substring checks |
| `.findIndex(` | 3 | Locate month index |
| `.sort(` | 3 | 1 in JavaScript, 2 as MongoDB sort |
| `.filter(` | 2 | Search and status filter |
| `.slice(` | 3 | Top-N selection |
| `new Set` / `new Map` | **0** | Not used |
| Queue / stack written by the team | **0** | Not used |
| Recursion written by the team | **0** | Not used |

---

## 2. Data Structures

### 2.1 Arrays

| Use | Source | Status |
|---|---|---|
| `monthlyData` array inside each user | `models/User.js` 20–29 | Directly implemented |
| Array of students returned by `/api/auth/students` | `authController.js` 189 | Directly implemented |
| Six-month window for analytics and the student chart | `authController.js` 521–529, `Waste.jsx` 31–45 | Directly implemented |
| Labelled face descriptors | `Login.jsx` 310–322 | Directly implemented |

### 2.2 Objects used as key–value maps (dictionaries)

| Use | Key → value | Source | Lookup cost |
|---|---|---|---|
| `mapping` / `labelToAccount` | `studentId` → `{ id, fullName, picture }` | `Login.jsx` 309, 323, 170 | O(1) average |
| Complaint counts by status | `status` → count | `ComplaintsDoubts.jsx` 61–67 | O(1) per update |
| Status labels / badge classes | value → text/CSS | `ComplaintsDoubts.jsx` 4–15 | O(1) |

**How to answer:** "When a face is matched, we look up the student details in a JavaScript object keyed by `studentId`, which gives constant-time lookup instead of searching an array."

### 2.3 Tree (hierarchical data)

The Firebase Realtime Database stores **one JSON tree**. Paths like `/lastDetected/month/waste` walk from the root down to a leaf. The project uses the tree but does not implement tree algorithms. **Status:** Used through a library.

### 2.4 Fixed-length numeric vectors

Each face descriptor is a **128-element `Float32Array`** produced by face-api.js. **Status:** Used through a library.

### 2.5 Not found

Sets, Maps, linked lists, stacks, queues, heaps, graphs and hash tables written by the team are **not found in implementation**. (The JavaScript event loop internally uses queues, which belongs to the runtime, not the project. See [Operating Systems](OPERATING_SYSTEMS.md#4-asynchronous-programming-and-the-event-loop).)

---

## 3. Algorithms

### 3.1 Linear search: finding the current month

```js
// utils/syncLogin.js line 72
let currentMonthData = mongoMonthlyData.find(md => md.year === currentYear && md.month === currentMonth);
```

| | |
|---|---|
| Time | **O(m)** per student |
| Space | O(1) extra |
| Used in | `syncLogin.js` 72, `syncLogout.js` 105 and 171, `markFineAsPaid` 411, `Waste.jsx` 16 |
| Status | Directly implemented |

Because *m* is small (one entry per month), linear search is the right choice.

### 3.2 Aggregation by reduction (sum and average)

```js
// utils/syncLogout.js lines 193-201
user.waste      = mongoMonthlyData.reduce((sum, m) => sum + safeNum(m.waste), 0);
user.totalFine  = mongoMonthlyData.reduce((sum, m) => sum + safeNum(m.totalFines), 0);
user.score      = Math.round(mongoMonthlyData.reduce((s, m) => s + safeNum(m.score), 0) / mongoMonthlyData.length);
```

| | |
|---|---|
| Time | **O(m)** per student (four passes, still linear) |
| Space | O(1) |
| Status | Directly implemented |

### 3.3 Sorting: top 5 wasters

```js
// controllers/authController.js lines 571, 579
topStudents.sort((a, b) => b.waste - a.waste);   // descending by waste
topStudents: topStudents.slice(0, 5),
```

| | |
|---|---|
| Algorithm | JavaScript's built-in `Array.prototype.sort` with a comparator (the engine's comparison sort) |
| Time | **O(k log k)** per month, then O(1) to take 5 |
| Better option for large *k* | A size-5 min-heap or partial selection: O(k log 5) ≈ O(k) |
| Status | Directly implemented (algorithm provided by the runtime) |

**MongoDB sorts:** `Complaint.find(filter).sort({ createdAt: -1 })` (`complaintController.js` 77, 115) asks the database to sort newest first. Without an index on `createdAt`, MongoDB sorts in memory, O(c log c). **Status:** Used through a library.

### 3.4 Monthly analytics: nested iteration

`getMonthlyAnalytics` (`authController.js` 514–601):

```text
for each of 6 months:
    for each student (n):
        find the month in monthlyData (m)
```

| | |
|---|---|
| Time | **O(6 · n · m)** = O(n · m) plus sorting O(k log k) per month |
| Space | O(n) for the student list |
| Status | Directly implemented |

**Improvement:** a MongoDB aggregation pipeline (`$unwind`, `$match`, `$group`) would do this inside the database.

### 3.5 Filtering and substring search (admin student list)

```js
// pages/Admin/StudentManagement.jsx lines 38-46
students.filter(s => {
  const matchesQuery = s.name?.toLowerCase().includes(query.toLowerCase())
                    || s.studentId?.toLowerCase().includes(query.toLowerCase());
  ...
});
```

| | |
|---|---|
| Time | **O(n · ℓ)**, where ℓ is string length (substring check per student) |
| Optimisation already present | Wrapped in `useMemo`, so it recomputes only when students, query or filter change |
| Status | Directly implemented |

Complaint search on the server uses a case-insensitive MongoDB regular expression (`$regex` with `$options: "i"`), which scans documents. **Status:** Directly implemented.

### 3.6 Nearest-neighbour search: face matching

```js
// react-face-auth-master/src/pages/Login.jsx lines 152-155
const faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors);
const results = resizedDetections.map((d) => faceMatcher.findBestMatch(d.descriptor));
```

| | |
|---|---|
| Algorithm | Compare the live 128-number descriptor with every registered descriptor using **Euclidean distance**; pick the smallest; reject if ≥ 0.6 (1-nearest-neighbour with a threshold) |
| Time per face per frame | **O(L × 128)** = O(L) |
| Gallery build | O(L) neural-network runs at page load |
| Status | Used through a library (face-api.js implements `FaceMatcher`) |

**Scaling idea:** for thousands of students, use a vector index (approximate nearest-neighbour) instead of linear comparison.

### 3.7 Mark-as-paid transformation

`markFineAsPaid` (`authController.js` 428–446): one pass to sum pending fines, one `map` to reset pending and recompute totals, one `reduce` for the new total. **Time O(m)**, **space O(m)** (new array from `map`). Directly implemented.

### 3.8 CSV generation

`exportToCSV` (`StudentManagement.jsx` 76–106) builds rows with `map`, escapes quotes and commas, and joins strings. **Time O(n · columns)**. Directly implemented.

### 3.9 Firmware arithmetic

| Computation | Line | Complexity |
|---|---|---|
| Distance = `duration × 0.0343 / 2` | 139 | O(1) |
| Average of 10 HX711 readings (`get_units(10)`, inside the library) | 199, 211 | O(10) |
| Waste = `abs(abs(final) − abs(initial))` | 214 | O(1) |
| Fine = `(waste − threshold) × 10` | 244 | O(1) |

---

## 4. Complexity Summary

| Operation | Time | Space | Status |
|---|---|---|---|
| Find current month | O(m) | O(1) | Directly implemented |
| Recalculate totals | O(m) | O(1) | Directly implemented |
| Student list with totals | O(n · m) | O(n · m) | Directly implemented |
| Monthly analytics | O(n · m + k log k) | O(n) | Directly implemented |
| Top 5 | O(k log k) | O(1) extra (in-place sort) | Directly implemented |
| Admin search filter | O(n · ℓ) | O(n) | Directly implemented |
| Face match per frame | O(L) | O(L) gallery | Used through a library |
| Login lookup by e-mail | Index lookup (B-tree, roughly O(log n)) | — | Used through a library (unique index) |
| Lookup by `studentId` | Collection scan, O(n) | — | Used through a library (no index) |

## 5. How to Answer "Which DSA did you use?"

> "Mostly arrays and objects. Each student's monthly history is an array, and we use linear search to find the current month, which is O(m) and fine because m is small. Totals are computed with `reduce` in O(m). For the dashboard we sort students by waste, O(k log k), and take the top five; a heap would make that O(k). For face recognition, the library does a nearest-neighbour search over 128-dimensional vectors with Euclidean distance, O(L) per frame. We use a JavaScript object as a hash map from student ID to student details for O(1) lookup."
