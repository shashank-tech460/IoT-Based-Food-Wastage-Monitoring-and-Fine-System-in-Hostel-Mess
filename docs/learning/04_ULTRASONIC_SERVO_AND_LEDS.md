# 04 · Ultrasonic Sensor, Servo Motor and LEDs

> **Level:** 🟢 Beginner · **Previous:** [03 Load Cell](03_LOAD_CELL_AND_HX711.md) · **Next:** [05 Firebase RTDB](05_FIREBASE_REALTIME_DATABASE.md) · **Project doc:** [Hardware](../hardware/HARDWARE_DOCUMENTATION.md)

---

## Part A: Ultrasonic Distance Sensor

### 1. What is it?

A sensor that sends a short burst of high-frequency sound (above human hearing) and listens for the echo. The echo time tells how far away an object is.

### 2. Why do we need it?

To notice that a student has come to the bin, without touching anything.

### 3. Where is it used?

`TRIG = D6`, `ECHO = D7`, function `getDistance()` (`Sem5_Edai2.ino` lines 37–38, 130–140). A distance below **10 cm** toggles Firebase `/solve` (line 165).

### 4. How does it work?

```text
1. TRIG pin HIGH for 10 µs  → sensor sends a sound pulse
2. ECHO pin stays HIGH until the echo returns
3. duration = pulseIn(ECHO, HIGH)          (microseconds)
4. distance = duration × 0.0343 ÷ 2        (cm)
```

- 0.0343 cm/µs is the speed of sound (343 m/s).
- Divide by 2 because the sound goes there **and back**.

**Worked example:** echo time 500 µs → 500 × 0.0343 ÷ 2 ≈ **8.6 cm** → less than 10 cm → hand detected.

### 5. Known issue in our code

`pulseIn()` is called without a timeout. If no echo returns, it gives **0**, which becomes **0 cm**, which is treated as a hand. Also, there is no *debounce* (a rule like "only react once until the hand moves away"), so a hand held near the sensor toggles the session on every loop. See [Known Limitations](../project/KNOWN_LIMITATIONS.md#1-hardware-and-firmware).

---

## Part B: Servo Motor

### 1. What is it?

A small motor with built-in position control. You tell it an **angle** (0°–180°) and it moves there and holds.

### 2. Why do we need it?

To open and close the bin lid automatically, so only recognised students can throw waste during a measured session.

### 3. Where is it used?

`myServo.attach(D5)`; `write(0)` when `check` becomes `true` ("opening"); `write(180)` when `check` becomes `false` ("closing") (lines 76, 196, 207).

### 4. How does it work?

The servo reads a **PWM** (pulse-width modulation) signal. The width of each pulse (roughly 1–2 ms, repeated about 50 times a second) sets the angle. The Arduino `Servo` library generates this signal for you.

---

## Part C: LEDs

| LED | Pin | Meaning in our project |
|---|---|---|
| Green | D8 | Student recognised; lid opening |
| Orange | D4 | Hand detected; `/solve` switched to `true` |
| Red | D3 | Hand detected; `/solve` switched to `false` |

An LED is driven with `digitalWrite(pin, HIGH/LOW)`. It normally needs a series resistor to limit current.

---

## Shared Questions (applies to all three parts)

| # | Topic | Answer |
|---|---|---|
| 6 | Why selected? | Standard, cheap, well supported by Arduino libraries |
| 7 | Alternatives | IR proximity sensor or PIR motion sensor (instead of ultrasonic); linear actuator or DC motor with limit switches (instead of servo); a small display or buzzer (instead of LEDs) |
| 8 | Advantages | Contactless sensing; precise lid angle without extra sensors; instant visual feedback |
| 9 | Disadvantages | Ultrasonic readings are affected by soft/angled surfaces and noise; servos draw current spikes and can brown-out a weak supply; LEDs give limited information |
| 10 | Project example | Hand → ultrasonic → `/solve` toggles → kiosk starts → recognised → servo opens + green LED |

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| How does an ultrasonic sensor measure distance? | Times the echo of a sound pulse; distance = time × speed of sound ÷ 2 |
| Why divide by 2? | The sound travels to the object and back |
| What happens if there is no echo in your code? | `pulseIn` returns 0, read as 0 cm, falsely detected as a hand |
| What is debouncing? | Ignoring repeated triggers until the input really changes again |
| How is a servo controlled? | With a PWM signal whose pulse width sets the angle |
| Why might the board reset when the servo moves? | The servo's current spike can drop the supply voltage; a separate supply is recommended |
