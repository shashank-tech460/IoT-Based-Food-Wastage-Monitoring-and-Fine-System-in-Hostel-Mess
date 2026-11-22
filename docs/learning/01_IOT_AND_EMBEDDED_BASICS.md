# 01 · IoT and Embedded Systems Basics

> **Level:** 🟢 Beginner · **Next:** [02 ESP8266 and Arduino](02_ESP8266_AND_ARDUINO.md) · **Index:** [Learning Path](README.md)

---

## 1. What Is It?

**IoT (Internet of Things)** means connecting physical objects (a bin, a fan, a door lock) to the internet so they can **sense**, **decide** and **act**, and share data with software.

An **embedded system** is a small computer built *inside* a device to do one job. Smart Sentinel's bin is an embedded system: an ESP8266 chip runs one program that controls the scale, the sensor, the lid and the LEDs.

## 2. Why Do We Need It?

A normal bin cannot tell **how much** food was thrown away or **who** threw it. Adding sensors, a microcontroller and an internet connection turns the bin into a data source that the mess administration can use.

## 3. Where Is It Used in Our Project?

| IoT layer | In Smart Sentinel |
|---|---|
| **Perception** (sense/act) | Load cell + HX711, ultrasonic sensor, servo motor, LEDs |
| **Network** (connect) | ESP8266 Wi-Fi |
| **Cloud / middleware** | Firebase Realtime Database |
| **Application** | Node.js backend, MongoDB, React web portal, face kiosk |

![Hardware block diagram](../diagrams/png/02-hardware-block-diagram.png)

*Figure: Hardware block diagram. Source: [`02-hardware-block-diagram.svg`](../diagrams/source/02-hardware-block-diagram.svg)*

## 4. How Does It Work?

### Sensors vs actuators

| Type | Direction | Our examples |
|---|---|---|
| **Sensor** | Real world → microcontroller | Ultrasonic (distance), load cell (weight) |
| **Actuator** | Microcontroller → real world | Servo (lid), LEDs (lights) |

### Digital vs analog

- **Digital** signals are only HIGH or LOW (1 or 0). LEDs and the ultrasonic TRIG pin use digital output.
- **Analog** signals vary smoothly. The load cell produces a tiny analog voltage. The HX711 converts it into a digital number, so the ESP8266 only needs two digital pins.

### The embedded program loop

Embedded programs usually run forever:

```text
setup:  prepare hardware once
loop:   read sensors → decide → act → repeat
```

## 5. How Does It Communicate with Other Components?

| Link | Technology |
|---|---|
| Sensors → ESP8266 | Wires to GPIO pins (digital pulses, HX711 serial clock/data) |
| ESP8266 → Internet | Wi-Fi |
| ESP8266 ↔ Cloud | Firebase Realtime Database library |
| Cloud ↔ Software | Firebase SDKs in the browser apps and backend |

## 6. Why Did We Select This Approach?

A Wi-Fi microcontroller plus a cloud database is the simplest way to make a bin report data without building a custom server protocol.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Manual weighing and a paper log | No automation, no student link |
| Raspberry Pi in the bin | More powerful (could run the camera too), but costlier and needs an operating system |
| Bluetooth instead of Wi-Fi | Needs a nearby phone or gateway |
| MQTT broker instead of Firebase | Common IoT protocol; needs a broker and extra backend code |

## 8. Advantages

- Automatic, objective measurement.
- Data is available instantly to software.
- Low-cost components.

## 9. Disadvantages

- Depends on Wi-Fi and cloud availability.
- Sensors need calibration and can give noisy readings.
- Connected devices need security.

## 10. Practical Example from Our Project

When a student's hand comes within 10 cm, the ultrasonic **sensor** detects it, the ESP8266 **decides** to toggle a cloud flag, and later the **actuator** (servo) opens the lid when the cloud says the student was recognised. That is the complete sense → decide → act cycle. See [Data Flow](../architecture/DATA_FLOW.md).

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| What is IoT? | Physical objects connected to the internet to sense, act and share data |
| Difference between a sensor and an actuator? | A sensor measures the world; an actuator changes it |
| What are the layers of an IoT system? | Perception, network, cloud/middleware, application |
| What is an embedded system? | A dedicated computer inside a device that performs one job |
| Why use a microcontroller instead of a PC? | Low cost, low power, small size, starts instantly, runs one task reliably |
