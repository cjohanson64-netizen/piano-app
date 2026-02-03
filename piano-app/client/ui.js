import { state, setInstrument } from "./state.js";

// DOM Elements
const staff = document.getElementById("staff");
const linkElement = document.getElementById("link-element");
const playButton = document.getElementById("play-button");

// Audio Context Setup
let audioCtx;
let activeOscillators = [];

let highlightTimeouts = [];

function clearHighlightTimeouts() {
  highlightTimeouts.forEach((id) => clearTimeout(id));
  highlightTimeouts = [];
}

function clearAllHighlights() {
  staff
    .querySelectorAll(".note.playing")
    .forEach((n) => n.classList.remove("playing"));
}

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

const noteFrequencies = {
  "key-c4": 261.63,
  "key-cs4": 277.18,
  "key-d4": 293.66,
  "key-ds4": 311.13,
  "key-e4": 329.63,
  "key-f4": 349.23,
  "key-fs4": 369.99,
  "key-g4": 392.0,
  "key-gs4": 415.3,
  "key-a4": 440.0,
  "key-as4": 466.16,
  "key-b4": 493.88,
  "key-c5": 523.25,
  "key-cs5": 554.37,
  "key-d5": 587.33,
  "key-ds5": 622.25,
  "key-e5": 659.26,
  "key-f5": 698.46,
  "key-fs5": 739.99,
  "key-g5": 783.99,
  "key-gs5": 830.61,
  "key-a5": 880.0,
  "key-as5": 932.33,
  "key-b5": 987.77,
  "key-c6": 1046.5,
};

// Keyboard Colors
const keyColors = {
  C: ["#ffffff", "#ff0000"],
  "C#": ["#000000", "#ff4400"],
  D: ["#ffffff", "#ff8800"],
  "D#": ["#000000", "#ffcc00"],
  E: ["#ffffff", "#ffff00"],
  F: ["#ffffff", "#00ff00"],
  "F#": ["#000000", "#008844"],
  G: ["#ffffff", "#008888"],
  "G#": ["#000000", "#0000ff"],
  A: ["#ffffff", "#8800ff"],
  "A#": ["#000000", "#880088"],
  B: ["#ffffff", "#ff00ff"],
};

function getPitchFromKeyId(keyId) {
  // "key-cs4" -> "cs4"
  return keyId.replace("key-", "").trim();
}

function getPitchLabel(pitchName) {
  // "cs4" -> "C", "as5" -> "A"
  return pitchName[0].toUpperCase();
}

function isSharpPitch(pitchName) {
  // "cs4" has 's' at index 1
  return pitchName[1] === "s";
}

function pitchNameToDisplay(pitchName) {
  // "cs4" -> "C#", "a4" -> "A"
  const letter = pitchName[0].toUpperCase();
  return isSharpPitch(pitchName) ? `${letter}#` : letter;
}

function setKeyColorByElement(el) {
  const pitchText = el.innerHTML.trim(); // "C", "C#", etc.
  const colors = keyColors[pitchText];
  if (!colors) return;

  const [oldColor, newColor] = colors;
  el.style.backgroundColor = newColor;
  setTimeout(() => {
    el.style.backgroundColor = oldColor;
  }, 250);
}

function renderPitch(pitchName, noteId) {
  if (!pitchName) return;

  const sharp = isSharpPitch(pitchName);
  const pitchClass = pitchName.replace("s", ""); // "cs4" -> "c4"
  const pitchLabel = getPitchLabel(pitchName); // "C"

  const noteSpan = document.createElement("span");

  noteSpan.classList.add("note", pitchClass);
  if (noteId) noteSpan.dataset.noteId = noteId;

  // sharp symbol
  if (sharp) {
    const sharpEl = document.createElement("p");
    sharpEl.className = "sharp";
    sharpEl.innerHTML = "♯";
    noteSpan.appendChild(sharpEl);
  }

  // notehead
  const notehead = document.createElement("p");
  notehead.className = "notehead";
  notehead.innerHTML = pitchLabel;
  notehead.style.color = keyColors[pitchNameToDisplay(pitchName)]?.[1] ?? "";
  noteSpan.appendChild(notehead);

  // ledger lines (only a few special cases you defined)
  const ledgerLinedNotes = {
    c4: '<span class="ledger"></span><br>',
    a5: '<span class="ledger"></span><br>',
    b5: '<span class="ledger start-space"></span><br>',
    c6: '<span class="ledger"></span><br><span class="ledger"></span><br>',
  };

  if (pitchClass in ledgerLinedNotes) {
    const ledger = document.createElement("span");
    ledger.innerHTML = ledgerLinedNotes[pitchClass];
    notehead.appendChild(ledger);
  }

  staff.appendChild(noteSpan);
}

// --- PUBLIC: wiring piano keys ---
export function setPianoKeys(onKeyClick) {
  const keys = [...document.querySelectorAll("#piano button")];
  keys.forEach((btn) => btn.addEventListener("click", onKeyClick));
}

// --- PUBLIC: instrument select ---
export function handleInstrumentChange(e) {
  setInstrument(e.currentTarget.value);
}

// --- CORE: play a key by id (this is what we’ll reuse for keyboard mapping) ---
export function playKeyById(keyId) {
  const el = document.getElementById(keyId);
  const frequency = noteFrequencies[keyId];
  if (!el || !frequency) return;

  initAudio();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const pitchName = getPitchFromKeyId(keyId);

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = state.currentInstrument;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.5);

  setKeyColorByElement(el);

  const noteObject = { id: crypto.randomUUID(), pitch: pitchName };
  state.melody.push(noteObject);

  renderPitch(pitchName, noteObject.id);
}

export function displayPitch(e) {
  playKeyById(e.currentTarget.id);
}

/* Playback */
function playMelody() {
  if (!state.isPlaying || !state.melody.length) return;

  initAudio();
  const startTime = audioCtx.currentTime;
  const secondsPerNote = 60 / state.currentTempo;

  state.melody.forEach((noteObject, index) => {
    const pitchName = noteObject.pitch;
    const keyId = "key-" + pitchName;
    const frequency = noteFrequencies[keyId];
    if (!frequency) return;

    const noteStart = startTime + index * secondsPerNote;
    const noteStop = noteStart + 0.5;

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = state.currentInstrument;
    osc.frequency.setValueAtTime(frequency, noteStart);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    gainNode.gain.setValueAtTime(0.5, noteStart);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, noteStop);

    activeOscillators.push(osc);

    osc.start(noteStart);

    const noteEl = staff.querySelector(`[data-note-id="${noteObject.id}"]`);
    if (noteEl) {
      const onDelayMs = (noteStart - audioCtx.currentTime) * 1000;
      const offDelayMs = (noteStop - audioCtx.currentTime) * 1000;

      const onId = setTimeout(
        () => {
          if (!state.isPlaying) return;
          noteEl.classList.add("playing");
        },
        Math.max(0, onDelayMs),
      );

      const offId = setTimeout(
        () => {
          noteEl.classList.remove("playing");
        },
        Math.max(0, offDelayMs),
      );

      highlightTimeouts.push(onId, offId);
    }
    osc.stop(noteStop);

    osc.onended = () => {
      activeOscillators = activeOscillators.filter((o) => o !== osc);
    };
  });
}

export function handlePlay() {
  if (state.isPlaying || !state.melody.length) return;

  state.isPlaying = true;

  playButton.disabled = true;
  playButton.style.backgroundColor = "#080";
  playButton.style.boxShadow = "none";
  playButton.style.transform = "translateY(8px)";

  playMelody();

  const secondsPerNote = 60 / state.currentTempo;
  const totalDurationMs = state.melody.length * secondsPerNote * 1000;

  setTimeout(() => {
    state.isPlaying = false;
    playButton.disabled = false;
    playButton.style.backgroundColor = "";
    playButton.style.boxShadow = "";
    playButton.style.transform = "";
  }, totalDurationMs);
}

export function handleStop() {
  state.isPlaying = false;
  clearHighlightTimeouts();
  clearAllHighlights();

  playButton.disabled = false;
  playButton.style.backgroundColor = "";
  playButton.style.boxShadow = "";
  playButton.style.transform = "";
  staff
    .querySelectorAll(".note.playing")
    .forEach((n) => n.classList.remove("playing"));

  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // ignore
    }
  });

  activeOscillators = [];
}

export function handleClear() {
  handleStop();
  clearHighlightTimeouts();
  clearAllHighlights();

  state.currentInstrument = "sine";
  state.currentTempo = 120;
  state.melody = [];

  staff.innerHTML =
    '<img id="treble-clef" src="./assets/Treble Clef.png" alt="treble-clef">';
}

// --- Theme switch ---
export function handleStyleSelect(e) {
  const style = e.currentTarget.value;
  linkElement.href = `./css/styles${style}.css`;
}
