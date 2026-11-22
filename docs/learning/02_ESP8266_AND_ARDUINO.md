# 02 · ESP8266 and Arduino Programming

> **Level:** 🟢 Beginner · **Previous:** [01 IoT Basics](01_IOT_AND_EMBEDDED_BASICS.md) · **Next:** [03 Load Cell and HX711](03_LOAD_CELL_AND_HX711.md) · **Project doc:** [Firmware](../hardware/FIRMWARE.md)

---

## 1. What Is It?

- **ESP8266** is a low-cost microcontroller chip with **built-in Wi-Fi**. Development boards built around it label their pins D0, D1, D2, and so on.
- **Arduino** is a programming environment (IDE + libraries) that lets you write C/C++ for microcontrollers using simple functions such as `digitalWrite()` and `delay()`.

## 2. Why Do We Need It?

The bin needs a small computer that can read sensors, move a servo **and** talk to the internet. The ESP8266 does all three on one board.

## 3. Where Is It Used in Our Project?

The single firmware file [`Sem5_Edai2/Sem5_Edai2.ino`](../../Sem5_Edai2/Sem5_Edai2.ino) runs on the ESP8266.

## 4. How Does It Work?

Every Arduino program has two functions:

| Function | Runs | In our firmware |
|---|---|---|
| `setup()` | Once at power-on | Connect Wi-Fi, start Firebase, attach servo, set pin modes, calibrate and tare the scale |
| `loop()` | Again and again, forever | Check distance, check the lid flag, weigh, calculate fines, pause 300 ms |

Common Arduino functions used:

| Function | Purpose | Example line |
|---|---|---|
| `pinMode(pin, OUTPUT)` | Set a pin as output | 80 |
| `digitalWrite(pin, HIGH)` | Turn a pin on | 134 |
| `pulseIn(pin, HIGH)` | Measure the length of a HIGH pulse | 138 |
| `delay(ms)` / `delayMicroseconds(us)` | Wait | 197, 135 |
| `Serial.begin` / `Serial.println` | Debug output to the PC | 55 |

### Blocking code

`delay(2000)` stops the whole program for 2 seconds. Nothing else (not even sensor checks) happens during that time. Our firmware uses blocking delays, which is simple but means the device cannot react while waiting.

## 5. How Does It Communicate with Other Components?

| With | How | Code |
|---|---|---|
| Wi-Fi router | `WiFi.begin(SSID, PASSWORD)` in station mode | lines 58–64 |
| Firebase | `FirebaseESP8266` library: `Firebase.getBool`, `setBool`, `getFloat`, `setFloat` | lines 166–246 |
| Sensors/actuators | GPIO pins D1–D8 | lines 37–51, 76 |
| Developer | Serial monitor at 115200 baud | line 55 |

## 6. Why Did We Select It?

Built-in Wi-Fi, very low cost, large Arduino community and a ready-made Firebase library.

## 7. Alternatives

| Alternative | Pros | Cons |
|---|---|---|
| ESP32 | More pins, faster, Bluetooth, two cores | Slightly costlier |
| Arduino Uno + Wi-Fi module | Very common | Two boards; Uno has little memory |
| Raspberry Pi | Full Linux; could run the camera | Higher cost and power; slower boot |

## 8. Advantages

- Cheap and widely available.
- Wi-Fi on the chip.
- Easy to program with Arduino.

## 9. Disadvantages

- Limited pins; some pins (D3, D4, D8) affect boot mode.
- Limited memory and processing power.
- Blocking code makes multitasking harder.

## 10. Practical Example from Our Project

```cpp
void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {   // waits until Wi-Fi connects
    delay(500);
    Serial.print(".");
  }
  ...
}
```

This loop waits **forever** if Wi-Fi is unavailable, a limitation documented in [Known Limitations](../project/KNOWN_LIMITATIONS.md#1-hardware-and-firmware).

## 11. Common Interview Questions

| Question | Short answer |
|---|---|
| Why ESP8266 for this project? | Built-in Wi-Fi, low cost, Arduino support, Firebase library |
| Difference between `setup()` and `loop()`? | `setup` runs once; `loop` repeats forever |
| What does `delay()` do and what is the problem? | Pauses everything; the device cannot respond during the pause |
| What is `pulseIn()`? | Measures how long a pin stays HIGH, used to time the ultrasonic echo |
| How would you avoid blocking delays? | Use `millis()`-based timing and a state machine |
| ESP8266 vs ESP32? | ESP32 has more pins, more power, Bluetooth and two cores |
