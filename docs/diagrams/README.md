# Diagrams

> **Related documents:** [Documentation Index](../README.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Data Flow](../architecture/DATA_FLOW.md)

All diagrams are drawn from components and behaviour found in the source code. Nothing is invented. Where information is missing (for example hardware models or wiring), the diagram says so.

---

## 1. Diagram List

| # | Diagram | Editable source | PNG export | 16:9 presentation |
|---|---|---|---|---|
| 1 | Complete system architecture | [SVG](source/01-system-architecture.svg) | [PNG](png/01-system-architecture.png) 3520×1960 | [SVG](presentation/01-system-architecture-16x9.svg) · [PNG](presentation/01-system-architecture-16x9.png) 3840×2160 |
| 2 | Hardware block diagram | [SVG](source/02-hardware-block-diagram.svg) | [PNG](png/02-hardware-block-diagram.png) 3120×1760 | [SVG](presentation/02-hardware-block-diagram-16x9.svg) · [PNG](presentation/02-hardware-block-diagram-16x9.png) 3840×2160 |
| 3 | Sensor → ESP8266 → Firebase flow | [SVG](source/03-sensor-data-flow.svg) | [PNG](png/03-sensor-data-flow.png) 3200×1700 | — |
| 4 | Weight measurement workflow | [SVG](source/04-weight-measurement-workflow.svg) | [PNG](png/04-weight-measurement-workflow.png) 3220×1480 | [SVG](presentation/04-weight-measurement-workflow-16x9.svg) · [PNG](presentation/04-weight-measurement-workflow-16x9.png) 3840×2160 |
| 5 | Firmware loop | [SVG](source/05-firmware-loop.svg) | [PNG](png/05-firmware-loop.png) 3560×2400 | — |
| 6 | Face recognition pipeline | [SVG](source/06-face-recognition-pipeline.svg) | [PNG](png/06-face-recognition-pipeline.png) 3620×1800 | [SVG](presentation/06-face-recognition-pipeline-16x9.svg) · [PNG](presentation/06-face-recognition-pipeline-16x9.png) 3840×2160 |
| 7 | Frontend–backend architecture | [SVG](source/07-frontend-backend-architecture.svg) | [PNG](png/07-frontend-backend-architecture.png) 3440×2020 | — |
| 8 | Data model (MongoDB + Firebase) | [SVG](source/08-data-model.svg) | [PNG](png/08-data-model.png) 3480×1960 | [SVG](presentation/08-data-model-16x9.svg) · [PNG](presentation/08-data-model-16x9.png) 3840×2160 |
| 9 | Identification and fine generation | [SVG](source/09-fine-generation.svg) | [PNG](png/09-fine-generation.png) 3160×1640 | [SVG](presentation/09-fine-generation-16x9.svg) · [PNG](presentation/09-fine-generation-16x9.png) 3840×2160 |
| 10 | End-to-end session sequence (full, steps 1–15) | [SVG](source/10-end-to-end-sequence.svg) | [PNG](png/10-end-to-end-sequence.png) 3840×2640 | Split into 10a and 10b for slides |
| 10a | Sequence part 1: identification (steps 1–10) | [SVG](source/10a-sequence-identification.svg) | [PNG](png/10a-sequence-identification.png) 3840×1924 | [SVG](presentation/10a-sequence-identification-16x9.svg) · [PNG](presentation/10a-sequence-identification-16x9.png) 3840×2160 |
| 10b | Sequence part 2: measurement and sync (steps 11–15) | [SVG](source/10b-sequence-measurement-sync.svg) | [PNG](png/10b-sequence-measurement-sync.png) 3840×1824 | [SVG](presentation/10b-sequence-measurement-sync-16x9.svg) · [PNG](presentation/10b-sequence-measurement-sync-16x9.png) 3840×2160 |

PNG exports are rendered at **2× the SVG size**. Presentation slides are 1920×1080 SVG and 3840×2160 PNG. The full sequence (diagram 10) is too tall for one readable slide, so it is presented as two slides (10a, 10b) with identical content.

## 2. Where Each Diagram Is Used

| Diagram | Used in |
|---|---|
| 1 | [README](../../README.md), [Architecture](../architecture/ARCHITECTURE.md), [Project Explanation](../interview/PROJECT_EXPLANATION.md) |
| 2 | [Hardware](../hardware/HARDWARE_DOCUMENTATION.md), [IoT Basics](../learning/01_IOT_AND_EMBEDDED_BASICS.md) |
| 3 | [Hardware](../hardware/HARDWARE_DOCUMENTATION.md) |
| 4 | [Data Flow](../architecture/DATA_FLOW.md) |
| 5 | [Firmware](../hardware/FIRMWARE.md) |
| 6 | [Face Recognition](../technical/FACE_RECOGNITION.md), [face-api.js learning](../learning/11_FACE_RECOGNITION_FACE_API_JS.md) |
| 7 | [Architecture](../architecture/ARCHITECTURE.md) |
| 8 | [Database Design](../database/DATABASE_DESIGN.md) |
| 9 | [Data Flow](../architecture/DATA_FLOW.md), [Waste and Fine Logic](../technical/WASTE_AND_FINE_LOGIC.md) |
| 10 | [Data Flow](../architecture/DATA_FLOW.md), [Hardware–Software Integration](../learning/12_HARDWARE_SOFTWARE_INTEGRATION.md) |
| 10a, 10b | Presentation slides; linked from [Data Flow](../architecture/DATA_FLOW.md#32-step-by-step) |

## 3. Visual Conventions

| Colour | Meaning |
|---|---|
| 🟧 Orange outline, light orange fill | Hardware / firmware |
| 🟨 Amber outline, light yellow fill | Firebase Realtime Database |
| 🟩 Green | Backend services (Node.js): main backend and face server |
| 🟦 Blue | Web frontend (React) |
| Teal | Face kiosk (face-api.js) |
| 🟪 Purple | MongoDB |
| Grey | Person / note |
| 🟥 Red dashed | Inactive code, unused data or known issue |

| Line style | Meaning |
|---|---|
| Solid arrow | Data or control flow |
| Double-headed arrow | Read and write in both directions |
| Dashed arrow | Response, earlier step, direct-to-Firebase write, or logical link |

Numbered black circles show the order of steps. Every diagram has its own legend.

## 4. Folder Layout

```text
docs/diagrams/
├── source/         editable SVG files (one per diagram)
├── png/            PNG exports of source/ at 2× scale
├── presentation/   16:9 slides: *-16x9.svg (1920×1080) and *-16x9.png (3840×2160)
└── tools/
    ├── build-presentation.mjs   builds presentation SVGs from source SVGs
    └── export-png.mjs           renders every SVG to PNG with headless Chrome/Edge
```

## 5. Editing and Regenerating

The SVG files in `source/` are plain, hand-editable SVG (text, rectangles, polylines). Open them in any text editor or a vector editor such as Inkscape.

After editing a source SVG:

```bash
cd docs/diagrams/tools
node build-presentation.mjs   # refresh the 16:9 versions of diagrams 1, 2, 4, 6, 8, 9, 10a, 10b
node export-png.mjs           # re-render all PNGs and check their dimensions
```

| Requirement | Notes |
|---|---|
| Node.js | Any recent version; the tools use only built-in modules |
| Google Chrome or Microsoft Edge | Found automatically on common paths; otherwise set `BROWSER=/path/to/browser` |

`export-png.mjs` prints `OK` for each file whose PNG size equals exactly twice the SVG size (and fails otherwise). After exporting, open each PNG and check visually that no text is clipped and no connector overlaps a label.

> **Keep presentation titles in sync:** slide titles and subtitles are defined in `tools/build-presentation.mjs`.
