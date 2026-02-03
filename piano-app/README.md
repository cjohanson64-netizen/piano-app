# 🎹 Piano Keyboard App

An interactive web-based piano keyboard that allows users to:
- Play notes using an on-screen keyboard
- See notes rendered on a treble staff in real time
- Record a melody and play it back at a chosen tempo
- Switch waveforms (sine, triangle, square, sawtooth)
- Toggle between visual themes

This project was built as a focused demonstration of:
- Web Audio API fundamentals
- UI ↔ state separation in vanilla JavaScript
- Interactive music visualization
- Thoughtful UX for music learners

---

## 🚀 Live Features

- **Playable Piano Keyboard**
  - Mouse-click interaction
  - Accurate pitch-to-frequency mapping (C4–C6)

- **Staff Notation Rendering**
  - Notes render sequentially on a treble staff
  - Ledger lines included for out-of-staff notes
  - Playback highlights notes on the staff in real time

- **Playback Controls**
  - Play / Stop / Clear melody
  - Adjustable tempo (120–240 BPM)

- **Audio Engine**
  - Web Audio API OscillatorNode
  - Instrument waveform selection
  - Clean start/stop handling with cancellation safeguards

- **Theming**
  - Runtime CSS swapping via `<link>` replacement
  - Blue and Red visual themes included

---

## 🧠 Architecture Overview

```text
index.html
│
├── main.js        // App wiring & event listeners
├── ui.js          // DOM manipulation, audio, rendering
├── state.js       // Centralized application state
├── utils.js       // Reserved for future helpers
│
├── css/
│   ├── styles1.css
│   └── styles2.css
│
└── assets/
    └── Treble Clef.png
