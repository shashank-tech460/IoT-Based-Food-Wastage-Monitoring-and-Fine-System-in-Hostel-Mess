# 03 · Load Cell and HX711 Amplifier

> **Level:** 🟢 Beginner · **Previous:** [02 ESP8266](02_ESP8266_AND_ARDUINO.md) · **Next:** [04 Ultrasonic, Servo, LEDs](04_ULTRASONIC_SERVO_AND_LEDS.md) · **Project doc:** [Hardware](../hardware/HARDWARE_DOCUMENTATION.md)

---

## 1. What Is It?

- A **load cell** is a metal bar that bends very slightly under weight. **Strain gauges** glued to it change their electrical resistance when it bends.
- The **HX711** is a small chip that **amplifies** the load cell's tiny signal and converts it into a **24-bit digital number**.

## 2. Why Do We Need It?

To calculate waste, the bin must know its weight before and after the student throws food. The load cell measures the weight; the HX711 makes the signal readable by the ESP8266.

## 3. Where Is It Used in Our Project?

| Item | Code (`Sem5_Edai2.ino`) |
|---|---|
| Pins | `DOUT = D2`, `SCK = D1` (lines 43–44) |
| Start | `scale.begin(...)` (line 93) |
| Calibration | `scale.set_scale(-236)` (line 108) |
| Zero | `scale.tare()` (line 109) |
| Read (10-sample average) | `scale.get_units(10)` (lines 199, 211) |

## 4. How Does It Work?

### The signal chain

```text
Weight → load cell bends → strain gauges change resistance
       → Wheatstone bridge gives a tiny voltage (millivolts)
       → HX711 amplifies (gain) and converts to a 24-bit number
       → ESP8266 reads the number on DOUT, clocking it with SCK
       → library: (raw − tare offset) ÷ calibration factor = weight
```

### Wheatstone bridge (simple idea)

Four resistors are arranged in a diamond. When they are balanced, the output is 0 V. When weight changes the strain gauges, the balance shifts and a small voltage appears. This makes very small changes measurable.

### Tare and calibration

| Step | Meaning | In our code |
|---|---|---|
| **Tare** | Remember the current reading as zero | Done once at power-on, so the bin must be empty |
| **Calibration factor** | Divide raw values by this number to get real units | `-236`, a fixed "testing value" (how it was found is not documented) |
| **Averaging** | Read several samples and average them to reduce noise | `get_units(10)` |

> The real unit (grams or something else) depends on how the calibration factor was chosen. In this project the unit is **unverified** ([details](../technical/WASTE_AND_FINE_LOGIC.md#7-units-unverified)).

## 5. How Does It Communicate with Other Components?

The HX711 uses a simple two-wire serial interface: the ESP8266 pulses **SCK** and reads one bit at a time from **DOUT**. The HX711 library hides this.

## 6. Why Did We Select It?

Load cells with HX711 boards are the standard low-cost way to weigh things with a microcontroller, and an Arduino library is available.

## 7. Alternatives

| Alternative | Comment |
|---|---|
| Force-sensitive resistor (FSR) | Cheap but inaccurate for weight |
| Industrial weighing scale with serial output | Accurate but expensive |
| Other ADCs (e.g. ADS1232) | Similar purpose, less common in hobby projects |

## 8. Advantages

- High resolution (24-bit).
- Cheap and easy to use.
- Only two microcontroller pins.

## 9. Disadvantages

- Needs careful mechanical mounting.
- Needs calibration; readings drift with temperature and time.
- Slow (about 10 samples per second by default), so averaging 10 samples takes about 1 second.

## 10. Practical Example from Our Project

```cpp
initialWeight = scale.get_units(10);   // lid opened, before waste
...
float finalWeight = scale.get_units(10);   // lid closed, after waste
measuredWeight = abs(abs(finalWeight) - abs(initialWeight));
```

Because the bin's own weight (and earlier waste) is in both readings, subtracting them leaves only the new waste. See [Weight Measurement Workflow](../architecture/DATA_FLOW.md#33-weight-measurement-detail).

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| How does a load cell work? | Strain gauges change resistance when the metal bends; a Wheatstone bridge turns that into a voltage |
| Why is the HX711 needed? | The load-cell voltage is far too small for the ESP8266; HX711 amplifies and digitises it |
| What is tare? | Setting the current reading as zero |
| How do you calibrate? | Put a known weight on the scale and adjust the factor until the reading matches |
| Why measure before and after? | The difference removes the bin's own weight and earlier waste |
| Why use absolute values? Is that a problem? | To avoid negative numbers, but it also counts removed items as waste |
