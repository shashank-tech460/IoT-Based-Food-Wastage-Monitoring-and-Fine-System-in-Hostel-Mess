# 07 · MongoDB, Mongoose and GridFS

> **Level:** 🟡 Intermediate · **Previous:** [06 Node.js and Express](06_NODEJS_AND_EXPRESS.md) · **Next:** [08 REST API Design](08_REST_API_DESIGN.md) · **Project doc:** [Database Design](../database/DATABASE_DESIGN.md)

---

## 1. What Is It?

- **MongoDB** is a **document database**. Instead of tables and rows, it stores JSON-like documents in collections.
- **Mongoose** is a Node.js library that defines **schemas** (field types and rules) for MongoDB documents and gives easy functions such as `User.findOne()`.
- **GridFS** is MongoDB's method for storing files (like photos) by splitting them into chunks.

## 2. Why Do We Need It?

The project needs a permanent store for user accounts, monthly waste and fine history, complaints and student photos, with queries for analytics.

## 3. Where Is It Used in Our Project?

| What | Where |
|---|---|
| Collections `users`, `complaints` | `edai2/Backend/models/User.js`, `Complaint.js` |
| GridFS bucket `images` | `edai2/Backend/config/gridfs.js`, `authController.js`, face server |
| Connection | `config/db.js` (`MONGO_URI`) |

## 4. How Does It Work?

### Documents and sub-documents

A user document holds an **array of monthly sub-documents**. This is called *embedding*: data that always belongs to one user is stored inside that user.

```json
{
  "email": "student@example.com",
  "role": "student",
  "studentId": "S001",
  "totalFine": 700,
  "monthlyData": [
    { "year": 2025, "month": 6, "waste": 450, "finesPending": 700, "finesCollected": 0 }
  ]
}
```

(Values are illustrative.)

### Embedding vs referencing

| Approach | Used for | Why |
|---|---|---|
| Embedding | `monthlyData` inside `users` | Always read together with the user; one read gets everything |
| Referencing | `complaints.student` → `users._id` | A complaint is separate; `.populate()` fetches the student when needed |

### GridFS

Files larger than the document size limit (16 MB), or files you want to stream, are stored in two collections:

- `images.files`: name, size, type, `metadata: { fullName, userId }`
- `images.chunks`: the binary data in pieces

## 5. How Does It Communicate with Other Components?

The main backend uses Mongoose for users/complaints and the native `mongodb` driver for GridFS. The face server uses the native driver to list and stream photos from the **same** bucket (if configured to the same database).

## 6. Why Did We Select It?

- Flexible schema suits evolving prototype data.
- JSON documents map naturally to JavaScript objects.
- GridFS keeps photos in the same database, so no separate file server is needed.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| MySQL / PostgreSQL | Strong relations and transactions; monthly data would need a separate table |
| Firebase only | Simpler stack, but weaker querying for analytics |
| Cloud storage (S3/Firebase Storage) for photos | Better for large files at scale |

## 8. Advantages

- Flexible, JSON-like data.
- Easy embedding of related data.
- Good Node.js support.

## 9. Disadvantages

- Integrity rules (for example unique `studentId`) must be defined explicitly. Ours is not unique.
- Multi-document consistency needs extra care.
- Two connections and inconsistent database names in our code cause configuration mistakes.

## 10. Practical Example from Our Project

```js
// models/User.js (simplified)
const userSchema = new mongoose.Schema({
  email:    { type: String, required: true, unique: true, lowercase: true },
  role:     { type: String, enum: ["student", "admin"], default: "student" },
  studentId:{ type: String },
  monthlyData: [{ year: Number, month: Number, waste: Number, finesPending: Number }]
}, { timestamps: true });
```

```js
// controllers/complaintController.js
Complaint.find(filter).sort({ createdAt: -1 })
         .populate("student", "name email studentId college roomNumber");
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| SQL vs NoSQL? | SQL uses fixed tables and joins; MongoDB stores flexible documents |
| Why embed `monthlyData`? | It is always used with the user and stays small (12 entries per year) |
| What does Mongoose add? | Schemas, validation, defaults and model methods |
| What is `populate()`? | Replaces a stored ObjectId with the referenced document |
| What is GridFS and why use it? | Chunked file storage in MongoDB; keeps photos with the data |
| What is an index? Which one is missing here? | A structure for fast lookup; `studentId` has no unique index |
