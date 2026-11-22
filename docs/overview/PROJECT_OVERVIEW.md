# Project Overview

**Smart Sentinel**: IoT-Based Food Wastage Monitoring and Fine System in Hostel Mess

> **Related documents:** [Features](FEATURES.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Data Flow](../architecture/DATA_FLOW.md) · [Known Limitations](../project/KNOWN_LIMITATIONS.md)

---

## 1. The Problem in Simple Words

In many hostel messes, students take more food than they eat and throw the rest away. Nobody measures how much is wasted or who wastes it, so:

- the mess cannot see how serious the problem is,
- students have no direct feedback about their own habits, and
- there is no fair way to encourage less waste.

## 2. The Idea

Smart Sentinel puts a **smart dustbin** in the mess. Before a student throws food away, the system:

1. **identifies the student** with face recognition on a camera screen (the *face kiosk*),
2. **opens the bin lid** automatically,
3. **weighs the food** that goes into the bin,
4. **adds a fine** if the amount is above a limit (the *threshold*) set by the admin, and
5. **saves the result** to the student's record, which the student and the admin can see on a web portal.

## 3. Objectives

| # | Objective | Where it is handled |
|---|---|---|
| 1 | Measure the weight of food waste for each disposal | ESP8266 firmware with a load cell and HX711 |
| 2 | Link each disposal to a specific student | Face kiosk using face-api.js |
| 3 | Apply a fine when waste is above an admin-defined threshold | ESP8266 firmware (see [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md)) |
| 4 | Store waste and fine history per student and per month | Main backend + MongoDB |
| 5 | Give admins a dashboard, student management and complaint handling | Main frontend (admin pages) |
| 6 | Give students a view of their waste, fines and a feedback channel | Main frontend (student pages) |

## 4. Who Uses the System

| User | What they do | Where |
|---|---|---|
| **Student** | Throws waste at the smart bin; checks waste history and fines; submits feedback | Face kiosk (at the bin) and main frontend |
| **Admin** | Registers students with a photo, sets the threshold, views analytics, marks fines as paid, manages complaints | Main frontend (admin pages) |
| **Public visitor** | Reads the landing and resource pages; sends a contact message | Main frontend (public pages) |
| **The bin (device)** | Detects a hand, opens/closes the lid, weighs waste, writes results | ESP8266 firmware |

## 5. How It Works: Short Version

```text
Hand near bin ──► Kiosk camera starts ──► Face recognised ──► Lid opens
     │                                                            │
     │                                         weight before ◄────┘
     ▼
Student logs out ──► Lid closes ──► weight after ──► waste = difference
                                                         │
                         fine added if waste > threshold ◄┘
                                                         │
                         result copied to MongoDB ◄──────┘ ──► web portal
```

The full step-by-step flow, with file references, is in [Data Flow](../architecture/DATA_FLOW.md).

## 6. The Five Programs

The project is **not one application**. It is five separate programs that cooperate:

| # | Program | Folder | Technology |
|---|---|---|---|
| 1 | Firmware | [`Sem5_Edai2/`](../../Sem5_Edai2/) | ESP8266, Arduino C++ |
| 2 | Main backend | [`edai2/Backend/`](../../edai2/Backend/) | Node.js, Express, MongoDB |
| 3 | Main frontend (web portal) | [`edai2/frontend/`](../../edai2/frontend/) | React 19, Vite |
| 4 | Face kiosk | [`react-face-auth-master/`](../../react-face-auth-master/) | React 18, face-api.js |
| 5 | Face server | [`react-face-auth-master/server/`](../../react-face-auth-master/server/) | Node.js, Express, MongoDB GridFS |

They are connected mainly through the **Firebase Realtime Database**, which works like a shared live notice board. See [Architecture](../architecture/ARCHITECTURE.md).

## 7. Scope

**In scope (implemented in code):**

- Weighing each disposal and calculating a per-disposal fine.
- Face recognition at the bin.
- Synchronising session results between Firebase and MongoDB.
- Admin and student web portals, complaints and analytics.

**Out of scope or not implemented:**

- Online payment processing (the payment page shows a static image only).
- Sending real e-mail warnings (the backend only logs a message).
- A behaviour-based score calculation.
- Multiple bins or simultaneous sessions.
- Production deployment, HTTPS and automated tests.

The honest status of every feature is listed in [Features](FEATURES.md).

## 8. Project Status

Smart Sentinel is an **academic prototype**. It runs on a local machine (`localhost`) and has known bugs, limitations and security gaps, which are documented openly in:

- [Known Limitations](../project/KNOWN_LIMITATIONS.md)
- [Security Policy](../../SECURITY.md)
- [Future Scope](../project/FUTURE_SCOPE.md)

> **Note:** Successful end-to-end testing on real hardware is **not claimed** in this documentation, because it has not been independently confirmed.
