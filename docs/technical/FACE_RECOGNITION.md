# Face Recognition

> **Related documents:** [Module Documentation](MODULE_DOCUMENTATION.md#3-face-kiosk-react-face-auth-master) · [Data Flow](../architecture/DATA_FLOW.md) · [Face Recognition with face-api.js (learning)](../learning/11_FACE_RECOGNITION_FACE_API_JS.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md#3-face-recognition)

Source: [`react-face-auth-master/src/pages/Login.jsx`](../../react-face-auth-master/src/pages/Login.jsx)

---

## 1. Simple Explanation

1. When a student is registered, the admin uploads **one photo**.
2. When the kiosk starts, it looks at every registered photo and turns each face into a list of **128 numbers** (a *face descriptor*). Faces of the same person give similar numbers.
3. When a student stands in front of the camera, the kiosk turns the live face into 128 numbers too.
4. It finds the registered face whose numbers are **closest**. If it is close enough, that student is recognised.

## 2. Origin of the Code

The kiosk is based on the open-source project **[BilalGumus/react-face-auth](https://github.com/BilalGumus/react-face-auth)**, released under the MIT License. Its license and copyright notice are preserved unchanged in [`react-face-auth-master/LICENSE`](../../react-face-auth-master/LICENSE).

| Part | Origin |
|---|---|
| React page structure (`Home`, `Login`, `Protected`, `Layout`, `UserSelect`), face-api.js scanning approach | Upstream template |
| Face server (`server/index.js`) and loading photos from MongoDB GridFS | Added in this project |
| Firebase integration (`/solve`, `/lastDetected`, `/students`) | Added in this project |
| Calls to the main backend (`/api/sync/*`, aggregate) | Added in this project |

## 3. Library and Models

The kiosk uses **face-api.js 0.22.2**, a JavaScript library built on TensorFlow.js that runs neural networks in the browser.

| Model file (in `public/models/`) | Loaded? | Job |
|---|---|---|
| `ssd_mobilenetv1_model` | ✅ | **Detect** faces (find face boxes in the image) |
| `face_landmark_68_model` | ✅ | Find **68 landmark points** (eyes, nose, mouth, jaw) to align the face |
| `face_recognition_model` | ✅ | Produce the **128-number descriptor** |
| `tiny_face_detector_model` | ❌ | Faster, less accurate detector, unused |
| `face_landmark_68_tiny_model` | ❌ | Smaller landmark model, unused |
| `mtcnn_model` | ❌ | Alternative detector, unused |
| `age_gender_model` | ❌ | Unused |
| `face_expression_model` | ❌ | Unused |

Loading code (`Login.jsx` lines 33–40):

```js
await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
```

## 4. Workflow

![Face recognition pipeline](../diagrams/png/06-face-recognition-pipeline.png)

*Figure 1: Face recognition pipeline. Source: [`06-face-recognition-pipeline.svg`](../diagrams/source/06-face-recognition-pipeline.svg)*

| Stage | What happens | Lines in `Login.jsx` |
|---|---|---|
| 1. Close the lid | On opening the login page, `check = false` | 26–31 |
| 2. Load models | The three models above | 33–40 |
| 3. Build gallery | `GET /api/users` (face server) → for each photo: `detectSingleFace → withFaceLandmarks → withFaceDescriptor` → `LabeledFaceDescriptors(label = studentId)` | 303–342 |
| 4. Wait for trigger | When Firebase `/solve` becomes `true`, start the webcam | 72–94 |
| 5. Scan | Every 1000/15 ms (about 15 times per second): `detectAllFaces → withFaceLandmarks → withFaceDescriptors`, draw boxes and landmarks | 140–166 |
| 6. Match | `new FaceMatcher(gallery)` and `findBestMatch` for each face; **only the first result** is used | 152–170 |
| 7a. Recognised | Save the match, write Firebase, call backend login sync and aggregate | 171–288 |
| 7b. Not recognised | Show "We did not recognize your face" | 289–294 |
| 8. Countdown | 3 seconds, then stop the camera, store `faceAuth` in `localStorage`, go to `/protected` | 102–126 |
| 9. Open lid | `Protected.jsx` sets `check = true` | `Protected.jsx` line 26 |

## 5. How Matching Works

- `FaceMatcher` compares descriptors using **Euclidean distance** (the straight-line distance between two 128-number points).
- face-api.js uses a default **distance threshold of 0.6**. If the best distance is above 0.6, the result is labelled `unknown`.
- `unknown` has no entry in the label → student map, so the login fails.
- The code does not change the threshold.

| Distance | Result |
|---|---|
| Smaller than 0.6 | Matched to the closest registered student |
| 0.6 or larger | `unknown` → not recognised |

## 6. Mapping a Face to a Student

| Data | Value |
|---|---|
| Label of each gallery face | `metadata.userId` of the photo (set to `studentId` at sign-up), otherwise the file id |
| Written to Firebase | `/lastDetected/id = studentId` |
| Used by the backend | `User.findOne({ studentId })` in the sync functions |

So the **`studentId` entered at registration is the link** between the photo, Firebase and MongoDB. It is not enforced as unique (see [Database Design](../database/DATABASE_DESIGN.md#5-indexing-and-integrity-gaps)).

## 7. Integration Status

| Question | Answer |
|---|---|
| Is face recognition used to log into the web portal? | **No.** Students and admins log into the portal with e-mail and password |
| Is it integrated with the bin? | **Yes**, through Firebase (`/solve`, `/lastDetected/check`) |
| Is it integrated with the backend? | **Yes**, through `/api/sync/login`, `/api/sync/logout` and `/api/users/:id/aggregate` using hard-coded `http://localhost:5000` URLs |
| Does it need the face server? | **Yes**, for the photo list and photo files |

## 8. Limitations and Failure Scenarios

| # | Limitation | Effect |
|---|---|---|
| 1 | One reference photo per student | Lower accuracy with different lighting, angle, glasses |
| 2 | No liveness detection | A printed photo or a phone screen may be accepted |
| 3 | Gallery built in the browser at every page load | Slow start-up as the number of students grows |
| 4 | Photos without a detectable face are skipped silently | That student can never be recognised; no warning to the admin |
| 5 | Only the first detected face is used | With two people in view, the wrong person may be chosen |
| 6 | Scan loop keeps running during the countdown | Firebase writes and backend sync calls repeat many times |
| 7 | Hard-coded `localhost:5000` | Kiosk must run on the backend computer |
| 8 | Photo list is served without authentication | Privacy concern (see [Security Policy](../../SECURITY.md)) |
| 9 | Default 0.6 threshold, not tuned | Possible false matches or false rejections |
