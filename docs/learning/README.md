# Learning Path

> **Related documents:** [Documentation Index](../README.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Interview Preparation](../interview/INTERVIEW_PREPARATION.md)

These guides explain every important technology used in Smart Sentinel, from zero. Each one starts with a simple explanation, then adds technical detail and real examples from this project's code.

---

## 1. How Each Guide Is Organised

Every technology section answers the same 11 questions:

| # | Question |
|---|---|
| 1 | What is it? |
| 2 | Why do we need it? |
| 3 | Where is it used in our project? |
| 4 | How does it work? |
| 5 | How does it communicate with other components? |
| 6 | Why did we select it? |
| 7 | What alternatives were available? |
| 8 | Advantages |
| 9 | Disadvantages |
| 10 | Practical example from our project |
| 11 | Common interview questions |

## 2. Recommended Order

| Level | Guide | You will understand |
|---|---|---|
| 🟢 Beginner | [01 IoT and Embedded Basics](01_IOT_AND_EMBEDDED_BASICS.md) | What IoT is; sensors vs actuators; microcontrollers |
| 🟢 Beginner | [02 ESP8266 and Arduino](02_ESP8266_AND_ARDUINO.md) | How the firmware is structured and runs |
| 🟢 Beginner | [03 Load Cell and HX711](03_LOAD_CELL_AND_HX711.md) | How the bin weighs waste |
| 🟢 Beginner | [04 Ultrasonic Sensor, Servo and LEDs](04_ULTRASONIC_SERVO_AND_LEDS.md) | Hand detection, lid movement, indicators |
| 🟡 Intermediate | [05 Firebase Realtime Database](05_FIREBASE_REALTIME_DATABASE.md) | How the device, kiosk and backend coordinate |
| 🟡 Intermediate | [06 Node.js and Express](06_NODEJS_AND_EXPRESS.md) | How the backend server works |
| 🟡 Intermediate | [07 MongoDB, Mongoose and GridFS](07_MONGODB_MONGOOSE_GRIDFS.md) | How data and photos are stored |
| 🟡 Intermediate | [08 REST API Design](08_REST_API_DESIGN.md) | How the frontend talks to the backend |
| 🟡 Intermediate | [09 Authentication: JWT and bcrypt](09_AUTHENTICATION_JWT_BCRYPT.md) | Login, tokens, password hashing, authorization |
| 🟡 Intermediate | [10 React Frontend](10_REACT_FRONTEND.md) | Components, routing, context, Vite, Tailwind |
| 🔴 Advanced | [11 Face Recognition with face-api.js](11_FACE_RECOGNITION_FACE_API_JS.md) | Detection, landmarks, embeddings, matching |
| 🔴 Advanced | [12 Hardware–Software Integration](12_HARDWARE_SOFTWARE_INTEGRATION.md) | The full handshake and its timing problems |
| 🔴 Advanced | [13 Error Handling and System Design](13_ERROR_HANDLING_AND_SYSTEM_DESIGN.md) | Failure modes, trade-offs, scaling |

## 3. Glossary

| Term | Simple meaning |
|---|---|
| **IoT** | Everyday objects connected to the internet so they can send and receive data |
| **Microcontroller** | A tiny computer on one chip that runs one program forever |
| **Firmware** | The program running on a microcontroller |
| **Sensor** | Measures something from the real world (distance, weight) |
| **Actuator** | Does something in the real world (moves a lid, lights an LED) |
| **GPIO** | General-purpose input/output pin on a microcontroller |
| **ADC** | Analog-to-digital converter: turns a voltage into a number |
| **PWM** | Pulse-width modulation: a signal used to set a servo's angle |
| **Tare** | Setting the current weight as zero |
| **Calibration factor** | Number used to convert raw sensor values into real units |
| **Firebase RTDB** | A cloud database that pushes changes to listeners in real time |
| **REST API** | A set of URLs a client calls with HTTP methods (GET, POST, …) to work with data |
| **JWT** | JSON Web Token: a signed string that proves who you are |
| **Hashing** | One-way conversion of a password so it cannot be read back |
| **Middleware** | A function that runs before a route handler (for example, to check a token) |
| **ODM** | Object-Document Mapper (Mongoose): maps JavaScript objects to MongoDB documents |
| **GridFS** | MongoDB's way of storing large files in chunks |
| **Face descriptor / embedding** | A list of numbers that represents a face |
| **Euclidean distance** | Straight-line distance between two points; small distance = similar faces |
| **Race condition** | When the result depends on which of two things happens first |
| **Proxy** | A middleman that forwards requests (Vite forwards `/api` to the backend) |
