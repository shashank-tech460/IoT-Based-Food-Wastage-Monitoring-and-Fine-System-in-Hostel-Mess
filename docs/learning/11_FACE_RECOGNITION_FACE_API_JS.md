# 11 · Face Recognition with face-api.js

> **Level:** 🔴 Advanced · **Previous:** [10 React Frontend](10_REACT_FRONTEND.md) · **Next:** [12 Hardware–Software Integration](12_HARDWARE_SOFTWARE_INTEGRATION.md) · **Project doc:** [Face Recognition](../technical/FACE_RECOGNITION.md)

---

## 1. What Is It?

**Face recognition** answers "*whose* face is this?". It is different from **face detection**, which only answers "*where* is a face?".

**face-api.js** is a JavaScript library that runs pre-trained neural networks in the browser (on top of TensorFlow.js) for face detection, landmarks and recognition.

## 2. Why Do We Need It?

To know which student is throwing waste, without cards or passwords at the bin.

## 3. Where Is It Used in Our Project?

[`react-face-auth-master/src/pages/Login.jsx`](../../react-face-auth-master/src/pages/Login.jsx), with model files in [`public/models/`](../../react-face-auth-master/public/models/).

## 4. How Does It Work?

![Face recognition pipeline](../diagrams/png/06-face-recognition-pipeline.png)

*Figure: Face recognition pipeline. Source: [`06-face-recognition-pipeline.svg`](../diagrams/source/06-face-recognition-pipeline.svg)*

### Step 1: Detection (SSD MobileNet v1)

A **convolutional neural network (CNN)** scans the image and outputs boxes around faces with a confidence score. *SSD* (Single Shot Detector) finds all faces in one pass; *MobileNet* is a light CNN designed for limited devices.

### Step 2: Landmarks (68-point model)

Finds 68 points on the face (eyebrows, eyes, nose, lips, jaw). These are used to **align** the face so that tilt and position matter less.

### Step 3: Descriptor (recognition model)

Another network (a ResNet-style model) converts the aligned face into **128 numbers**, a *face embedding*. The network was trained so that:

- photos of the **same** person give embeddings that are **close** together,
- photos of **different** people give embeddings that are **far** apart.

### Step 4: Matching (FaceMatcher)

**Euclidean distance** between two embeddings *a* and *b*:

```text
distance = √( (a1 − b1)² + (a2 − b2)² + … + (a128 − b128)² )
```

`FaceMatcher` returns the closest registered label. If the smallest distance is **above 0.6** (face-api.js default), the label is `unknown`.

## 5. How Does It Communicate with Other Components?

| Step | Communication |
|---|---|
| Load models | HTTP GET of files under `/models` (served by Vite from `public/`) |
| Build gallery | `GET /api/users` and `/api/images/:id` from the face server |
| Trigger | Firebase `/solve` listener |
| After match | Firebase writes; `fetch` to the main backend sync API |

## 6. Why Did We Select It?

- Runs fully in the browser; no Python or GPU server needed.
- Pre-trained models included.
- An open-source React template already used it, which gave a working starting point.

## 7. Alternatives

| Alternative | Pros | Cons |
|---|---|---|
| Python + OpenCV + `face_recognition` (dlib) | Mature, accurate | Needs a Python server |
| Cloud APIs (AWS Rekognition, Azure Face) | Accurate, managed | Cost, privacy, internet dependency |
| MediaPipe | Fast detection | Recognition needs extra work |
| RFID cards / QR codes | Simple, reliable | Cards can be shared or lost |

## 8. Advantages

Contactless; no extra hardware beyond a webcam; works offline after the models are loaded.

## 9. Disadvantages

- Accuracy depends on lighting, camera and photo quality.
- No liveness check (photo spoofing).
- Gallery is computed in the browser at each start, which is slow for many students.
- face-api.js is no longer actively maintained (last release 0.22.2).
- Privacy: face images are sensitive personal data.

## 10. Practical Example from Our Project

```js
// Build one labelled descriptor per registered photo (Login.jsx)
const img = await faceapi.fetchImage(url);
const det = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
labeled.push(new faceapi.LabeledFaceDescriptors(String(label), [det.descriptor]));

// Match live faces
const faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors);
const results = resizedDetections.map((d) => faceMatcher.findBestMatch(d.descriptor));
const best = results[0];   // only the first face is used
```

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| Detection vs recognition? | Where a face is vs whose face it is |
| What is a face embedding? | A vector (128 numbers) that represents a face |
| How do you decide a match? | Euclidean distance below 0.6 to the nearest registered face |
| What do the 68 landmarks do? | Align the face before computing the embedding |
| What happens with two faces in view? | Our code uses only the first result |
| How could someone fool it? | Show a photo; liveness detection is needed |
| How would you scale to 1 000 students? | Pre-compute and store descriptors on the server; load once |
| Why did you not train your own model? | Pre-trained models are accurate enough for a prototype and need no dataset |
