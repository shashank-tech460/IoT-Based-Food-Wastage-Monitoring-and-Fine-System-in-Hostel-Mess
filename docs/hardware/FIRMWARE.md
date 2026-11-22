# Firmware

> **Related documents:** [Hardware](HARDWARE_DOCUMENTATION.md) · [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md) · [Data Flow](../architecture/DATA_FLOW.md) · [ESP8266 and Arduino (learning)](../learning/02_ESP8266_AND_ARDUINO.md)

Source file: [`Sem5_Edai2/Sem5_Edai2.ino`](../../Sem5_Edai2/Sem5_Edai2.ino) (259 lines, Arduino C++ for ESP8266).

---

## 1. Requirements

| Item | Details |
|---|---|
| IDE | Arduino IDE with the ESP8266 board package |
| Libraries | `ESP8266WiFi` (included with the core), `FirebaseESP8266`, `HX711`, `Servo` |
| Cloud | A Firebase project with a Realtime Database and an e-mail/password user for the device |
| Serial monitor | 115200 baud (`Serial.begin(115200)`, line 55) |

Library versions are not recorded in the repository.

## 2. Configuration

The sketch keeps its configuration as `#define` values at the top of the file. Replace them with your own values before uploading. **Never commit real values.**

```cpp
#define WIFI_SSID         "your-wifi-name"
#define WIFI_PASSWORD     "your-wifi-password"
#define FIREBASE_EMAIL    "device-user@example.com"
#define FIREBASE_PASSWORD "device-user-password"
#define FIREBASE_API_KEY  "your-firebase-web-api-key"
// and in setup():
config.database_url = "https://your-project-default-rtdb.firebaseio.com/";
```

## 3. `setup()`: What Happens at Power-On

| Order | Action | Lines |
|---|---|---|
| 1 | Start serial output at 115200 baud | 55 |
| 2 | Connect to Wi-Fi and **wait forever** until connected | 58–64 |
| 3 | Configure Firebase (API key, database URL, e-mail/password) and call `Firebase.begin` | 67–71 |
| 4 | Print "Firebase Connected!" only if `Firebase.ready()` is already true (usually not at this instant) | 73 |
| 5 | Attach the servo to D5 and move it to 0° | 76–77 |
| 6 | Set ultrasonic and LED pins as input/output | 80–85 |
| 7 | Start the HX711, print raw readings, set the calibration factor `-236` and **tare** | 93–122 |

## 4. `loop()`: What Happens Repeatedly

![Firmware loop](../diagrams/png/05-firmware-loop.png)

*Figure 1: Firmware loop decisions. Source: [`05-firmware-loop.svg`](../diagrams/source/05-firmware-loop.svg)*

| Part | Action | Lines |
|---|---|---|
| A. Debug weight | Print a single and a 10-sample reading; power the HX711 down and up | 149–156 |
| B. Hand check | Measure distance. If below 10 cm: read `/solve`, invert it, write it back, set orange/red LED | 160–182 |
| C. Lid/session check | Read `/lastDetected/check`. Act only if it differs from `lastCheck` | 185–189 |
| C1. `check` became `true` | Green LED, servo 0°, wait 2 s, read **initial weight** (10 samples), write `/First` | 190–204 |
| C2. `check` became `false` | Servo 180°, wait 2 s, green LED off, read **final weight**, write `/Second`, compute waste, update month waste and fines | 205–254 |
| D. Pause | `delay(300)` | 258 |

### 4.1 Waste and fine calculation (part C2)

```cpp
measuredWeight = abs(abs(finalWeight) - abs(initialWeight));      // line 214
// read current month waste (w) and threshold
Firebase.setFloat(firebaseData, "/lastDetected/month/waste", measuredWeight + w);   // line 233
float finalPending = (measuredWeight - threshold) * 10;           // line 244
if (measuredWeight > threshold) {
  Firebase.setFloat(firebaseData, "/lastDetected/month/finesPending",
                    finalPending + pendingFines);                 // line 246
}
```

The formula is explained with an example in [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md#2-location-1-esp8266-firmware-active).

## 5. Firebase Paths Used

| Path | Operation | When |
|---|---|---|
| `/solve` | read + write (toggle) | Hand closer than 10 cm |
| `/lastDetected/check` | read | Every loop |
| `/First` | write | After lid opens |
| `/Second` | write | After lid closes |
| `/lastDetected/month/waste` | read + write | After lid closes |
| `/Threshold/value` | read | After lid closes |
| `/lastDetected/month/finesPending` | read + write (only if over threshold) | After lid closes |

## 6. Timing

| Item | Approximate time | Source |
|---|---|---|
| Debug readings + HX711 power cycle | about 1 s (10 samples at the HX711's default 10 samples/s) + 100 ms | lines 150–156 |
| Pause at end of loop | 300 ms | line 258 |
| Wait after moving the servo | 2 s | lines 197, 208 |
| Loop period when idle | roughly 1.5 s plus Firebase round-trips | estimate from the above |

These are estimates from the code, not measurements.

## 7. Error Handling

| Situation | Current behaviour |
|---|---|
| Wi-Fi unavailable at power-on | Waits forever in `setup()` |
| Wi-Fi lost later | No explicit handling in the sketch |
| Firebase read fails | Most reads are inside `if (...)`, so the action is skipped. Two reads are not protected (see bug F-1) |
| Firebase write fails | Ignored |
| HX711 not ready | Not checked |

## 8. Known Firmware Bugs

| ID | Bug | Lines | Effect |
|---|---|---|---|
| F-1 | `if (Firebase.getFloat(...));` has a stray semicolon, so the block after it always runs | 223, 228 | If the read fails, the previous response value is used for the month waste or the threshold |
| F-2 | `pulseIn()` has no timeout argument | 138 | No echo → 0 cm → treated as a hand → `/solve` toggles unexpectedly |
| F-3 | No debounce or edge detection on hand detection | 165–182 | Holding a hand near the sensor toggles `/solve` on every loop |
| F-4 | Waste uses `abs(abs(final) − abs(initial))` | 214 | Taking items out of the bin is also counted as waste |
| F-5 | An `else` is followed by a commented-out line, so only `initialWeight = 0;` belongs to the `else` | 249–252 | Harmless today but confusing |
| F-6 | Calibration factor is hard-coded; tare only at power-on | 108–109 | Drift cannot be corrected without re-flashing |

These are documented, not fixed, because this phase changes documentation only. See [Known Limitations](../project/KNOWN_LIMITATIONS.md) and [Future Scope](../project/FUTURE_SCOPE.md).

## 9. Uploading the Firmware

1. Install the ESP8266 board package and the libraries listed above.
2. Open `Sem5_Edai2/Sem5_Edai2.ino`.
3. Replace the configuration values (section 2) with your own.
4. Select the correct ESP8266 board and COM port.
5. Upload, then open the Serial Monitor at **115200 baud**.
6. Keep the bin **empty** during power-on so the tare is correct.

Troubleshooting: [Troubleshooting Guide](../guides/TROUBLESHOOTING.md#2-hardware-and-firmware).
