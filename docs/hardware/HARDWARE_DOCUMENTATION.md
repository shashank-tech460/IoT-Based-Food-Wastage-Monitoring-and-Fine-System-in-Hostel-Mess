# Hardware Documentation

> **Related documents:** [Firmware](FIRMWARE.md) · [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md) · [Load Cell and HX711 (learning)](../learning/03_LOAD_CELL_AND_HX711.md) · [Ultrasonic, Servo and LEDs (learning)](../learning/04_ULTRASONIC_SERVO_AND_LEDS.md)

> **Scope of this page:** everything here comes from the pin definitions and logic in [`Sem5_Edai2/Sem5_Edai2.ino`](../../Sem5_Edai2/Sem5_Edai2.ino). The repository contains **no** wiring diagram, component datasheet, power design or hardware photograph. Component models and ratings are therefore listed as *not documented*.

---

## 1. What the Smart Bin Does (Simple Version)

The smart bin is a normal dustbin with:

- a **brain** (ESP8266 microcontroller with Wi-Fi),
- a **scale** under it (load cell + HX711 amplifier),
- an **eye** that notices a hand (ultrasonic distance sensor),
- an **arm** that moves the lid (servo motor), and
- three **lights** (LEDs) that show what is happening.

## 2. Component List

| Component | Role in the project | Model / rating | Code reference |
|---|---|---|---|
| ESP8266 development board | Runs the firmware, connects to Wi-Fi and Firebase | Not documented (code uses D-style pin labels) | `#include <ESP8266WiFi.h>` line 1 |
| Load cell | Converts the bin's weight into a tiny electrical signal | Capacity not documented | via HX711 |
| HX711 load-cell amplifier | Amplifies the load-cell signal and converts it to a digital number | — | lines 43–46, 93 |
| Ultrasonic distance sensor | Detects a hand closer than 10 cm | Not documented | lines 37–38, 130–140 |
| Servo motor | Opens and closes the lid | Not documented | lines 29, 76 |
| Green LED | Lid open / student authenticated | — | line 49 |
| Orange LED | `/solve` was switched to `true` | — | line 50 |
| Red LED | `/solve` was switched to `false` | — | line 51 |
| Power supply | Powers the board, servo and sensors | Not documented | — |

## 3. Pin Mapping

![Hardware block diagram](../diagrams/png/02-hardware-block-diagram.png)

*Figure 1: Hardware block diagram (pin labels from code; physical wiring not documented). Source: [`02-hardware-block-diagram.svg`](../diagrams/source/02-hardware-block-diagram.svg)*

| Signal | ESP8266 pin | Direction | Code |
|---|---|---|---|
| HX711 DOUT (data) | D2 | Input | `#define LOADCELL_DOUT_PIN D2` (line 43) |
| HX711 SCK (clock) | D1 | Output | `#define LOADCELL_SCK_PIN D1` (line 44) |
| Ultrasonic TRIG | D6 | Output | `#define TRIG D6` (line 37) |
| Ultrasonic ECHO | D7 | Input | `#define ECHO D7` (line 38) |
| Servo signal | D5 | Output (PWM) | `myServo.attach(D5)` (line 76) |
| Green LED | D8 | Output | `#define Green D8` (line 49) |
| Orange LED | D4 | Output | `#define Orange D4` (line 50) |
| Red LED | D3 | Output | `#define Red D3` (line 51) |

> **Hardware note:** on ESP8266 boards, D3, D4 and D8 are *boot-mode* pins. They must be at specific levels when the board powers on. LEDs connected to them normally work, but an incorrect connection can stop the board from booting. This is general ESP8266 behaviour, not something tested in this project.

## 4. How Each Part Works

### 4.1 Load cell and HX711

| Step | What happens |
|---|---|
| 1 | Weight bends the metal load cell very slightly |
| 2 | Strain gauges on it change resistance, creating a tiny voltage difference |
| 3 | The HX711 amplifies this and converts it into a 24-bit number |
| 4 | The ESP8266 reads the number over two wires (DOUT, SCK) |
| 5 | The HX711 library subtracts the *tare* (empty value) and divides by the *calibration factor* |

Calibration in this project (lines 108–109):

```cpp
scale.set_scale(-236);   // calibration factor (comment in code: "Your testing value")
scale.tare();            // set the current weight as zero at power-on
```

| Item | Value | Comment |
|---|---|---|
| Calibration factor | `-236` | Fixed in code; how it was determined is not documented |
| Tare | Once, in `setup()` | The bin must be empty and still at power-on |
| Readings per measurement | 10 (`get_units(10)`) | Averaged |
| Output unit | **Unverified** | Depends on the calibration; see [Units](../technical/WASTE_AND_FINE_LOGIC.md#7-units-unverified) |

### 4.2 Ultrasonic sensor

The sensor sends a short sound pulse and measures how long the echo takes (lines 130–140):

```cpp
digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
long duration = pulseIn(ECHO, HIGH);   // echo time in microseconds
return duration * 0.0343 / 2;          // distance in cm
```

- Speed of sound ≈ 0.0343 cm/µs; divide by 2 because the sound travels to the object and back.
- If the distance is **below 10 cm**, the firmware treats it as a hand (line 165).
- `pulseIn` is called without a timeout. When no echo returns, it gives 0, which reads as **0 cm** and therefore as a hand. See [Known Limitations](../project/KNOWN_LIMITATIONS.md#1-hardware-and-firmware).

### 4.3 Servo motor

| Event | Servo command | Code comment |
|---|---|---|
| Power-on | `write(0)` | — |
| `check` becomes `true` | `write(0)` | "opening servo" |
| `check` becomes `false` | `write(180)` | "closing servo" |

The power-on position equals the "open" position. Which physical position is actually open depends on how the servo is mounted, which is not documented.

### 4.4 LEDs

| LED | Turned on when | Code |
|---|---|---|
| Orange | A hand toggles `/solve` to `true` | lines 172–175 |
| Red | A hand toggles `/solve` to `false` | lines 176–180 |
| Green | `check` becomes `true` (lid opening); turned off when `check` becomes `false` | lines 191–193, 209 |

## 5. Sensor-to-Cloud Data Flow

![Sensor to ESP8266 to Firebase flow](../diagrams/png/03-sensor-data-flow.png)

*Figure 2: Sensor → ESP8266 → Firebase data flow. Source: [`03-sensor-data-flow.svg`](../diagrams/source/03-sensor-data-flow.svg)*

| Sensor / actuator | Firebase path(s) |
|---|---|
| Ultrasonic sensor | toggles `/solve` |
| Servo + LEDs | react to `/lastDetected/check` |
| Load cell | writes `/First`, `/Second`, `/lastDetected/month/waste`, `/lastDetected/month/finesPending` |
| (reads) | `/Threshold/value`, `/lastDetected/month/waste`, `/lastDetected/month/finesPending` |

## 6. Hardware Information Not Available

The following must be added by the project team before they can be documented:

- Exact ESP8266 board variant
- Load-cell capacity and mounting
- Ultrasonic sensor and servo models
- Power supply design (voltage, current, whether the servo has a separate supply)
- Wiring diagram or schematic
- Photographs of the prototype
- Confirmation of real-hardware test results

Firmware details: [Firmware](FIRMWARE.md).
