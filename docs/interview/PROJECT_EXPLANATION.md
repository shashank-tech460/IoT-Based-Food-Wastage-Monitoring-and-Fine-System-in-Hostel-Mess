# Project Explanation Scripts

> **Related documents:** [Interview Preparation](INTERVIEW_PREPARATION.md) · [Viva Preparation](VIVA_PREPARATION.md) · [Project Overview](../overview/PROJECT_OVERVIEW.md) · [Architecture](../architecture/ARCHITECTURE.md)

Practise these aloud. Use your own words once you are comfortable; the facts stay the same.

---

## 1. 30-Second Introduction

> "Smart Sentinel is an IoT system that measures food waste in a hostel mess and links it to each student. A smart dustbin built on an ESP8266 weighs the waste with a load cell. A face-recognition kiosk identifies the student and opens the lid. If the waste is above an admin-set threshold, a fine is added. The results are stored in MongoDB and shown on a React web portal for admins and students. The parts coordinate in real time through the Firebase Realtime Database."

## 2. One-Minute Explanation

> "Food waste in hostel messes is high, and nobody knows who wastes how much. Our project, Smart Sentinel, makes the dustbin smart.
>
> When a student brings a hand near the bin, an ultrasonic sensor notices it and the ESP8266 sets a flag in Firebase. A browser kiosk with a webcam sees that flag, starts the camera and recognises the student using face-api.js. It then tells the bin to open the lid through another Firebase flag.
>
> The bin weighs itself before and after the student throws food. The difference is the waste. If it is above the threshold the admin set, the device adds a fine of ten units per unit over the limit.
>
> When the student logs out, our Node.js backend copies the session's waste and fine into MongoDB. Admins see analytics, manage students, mark fines as paid and handle complaints; students see their waste history and fines."

## 3. Three-Minute Detailed Explanation

### 3.1 Problem (20 s)

> "Messes cannot measure individual waste, so they cannot give feedback or apply fair rules. We wanted automatic measurement linked to identity."

### 3.2 Architecture (60 s)

> "The system has five programs:
>
> 1. **ESP8266 firmware** with a load cell and HX711, an ultrasonic sensor, a servo for the lid and three status LEDs.
> 2. A **face kiosk**, a React app using face-api.js in the browser.
> 3. A small **face server** that serves registered student photos from MongoDB GridFS.
> 4. The **main backend** in Node.js and Express, with MongoDB, JWT authentication and the sync logic.
> 5. The **main frontend**, a React portal for admins and students.
>
> They coordinate through the **Firebase Realtime Database**. Two flags drive everything: `solve`, which the device toggles when it detects a hand, and `check`, which the kiosk sets to open or close the lid. MongoDB is the permanent record."

### 3.3 One session (60 s)

> "A hand near the sensor toggles `solve` to true. The kiosk opens the camera, computes a 128-number face descriptor, and matches it against all registered students using Euclidean distance with a 0.6 threshold. On a match, it writes the student into Firebase and calls our backend's login sync, which copies the student's current month data from MongoDB into Firebase. Then it sets `check` to true.
>
> The device sees `check` change, opens the lid and takes the 'before' weight. When the student logs out, `check` becomes false; the device closes the lid, takes the 'after' weight, adds the difference to the month's waste and adds a fine if it is above the threshold. The backend's logout sync waits about six seconds, reads the month values from Firebase and saves them into MongoDB."

### 3.4 Portal (20 s)

> "Admins register students with a photo, set the threshold, see six-month charts and the top wasters, mark fines as paid, export a CSV and manage complaints. Students see their waste, pending and paid fines, and can send feedback."

### 3.5 Honest limitations and future work (20 s)

> "It is a prototype. The logout sync relies on a time delay, there is only one session at a time, face recognition has no liveness check, and some admin routes still need server-side authorization. Our next steps are securing the APIs and Firebase rules, adding a 'measurement done' acknowledgement from the device, and moving the fine calculation to a single place in the backend."

---

## 4. Problem Statement (formal)

> "To design and develop an IoT-based system that automatically measures food waste at the point of disposal in a hostel mess, identifies the student responsible using face recognition, applies a configurable threshold-based fine, and maintains per-student monthly records accessible through web dashboards for students and administrators."

## 5. Whiteboard Drawing Guide

Draw in this order (about 2 minutes):

1. Bin box with ESP8266 in the middle; attach load cell/HX711, ultrasonic, servo and LEDs.
2. A cloud labelled **Firebase RTDB** with `solve`, `check`, `lastDetected`, `Threshold`.
3. Kiosk (camera + face-api.js) beside the bin, connected to Firebase and to a small **Face server → GridFS**.
4. **Express backend** connected to Firebase (sync) and **MongoDB**.
5. **React portal** connected to the backend (and to Firebase for the threshold).
6. Number the session arrows 1–7 as in [Data Flow](../architecture/DATA_FLOW.md#31-in-simple-words).

Reference: [System architecture diagram](../diagrams/png/01-system-architecture.png).

## 6. My Contribution

> **Pending confirmation.** Fill this section with your own confirmed work before an interview. Do not claim work you did not do. See [Contributions](../project/CONTRIBUTIONS.md).

Template:

| Area | What I did | Evidence (files) |
|---|---|---|
| | | |
