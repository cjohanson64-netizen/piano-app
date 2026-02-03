import {
  displayPitch,
  handleStyleSelect,
  handlePlay,
  handleStop,
  handleClear,
  handleInstrumentChange,
  setPianoKeys,
  playKeyById,
} from "./ui.js";
import { updateTempo } from "./state.js";

// DOM Elements
const styleSelect = document.getElementById("style-select");
const instrumentSelect = document.getElementById("instrument-select");
const tempoInput = document.getElementById("tempo-input");
const playButton = document.getElementById("play-button");
const stopButton = document.getElementById("stop-button");
const clearButton = document.getElementById("clear-button");

// Wire up controls
styleSelect.addEventListener("change", handleStyleSelect);
instrumentSelect.addEventListener("change", handleInstrumentChange);

// Use input for live changes; you can swap to "change" if you prefer.
tempoInput.addEventListener("input", updateTempo);
playButton.addEventListener("click", handlePlay);
stopButton.addEventListener("click", handleStop);
clearButton.addEventListener("click", handleClear);

//Keyboard mapping and controls
const keyMap = {
  a: "key-c4",
  w: "key-cs4",
  s: "key-d4",
  e: "key-ds4",
  d: "key-e4",
  f: "key-f4",
  t: "key-fs4",
  g: "key-g4",
  y: "key-gs4",
  h: "key-a4",
  u: "key-as4",
  j: "key-b4",
  k: "key-c5",
};

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName?.toLowerCase();
  if (tag === "input" || tag === "select" || tag === "textarea") return;

  if (e.repeat) return;

  const key = e.key.toLowerCase();
  const keyId = keyMap[key];
  if (!keyId) return;

  e.preventDefault();
  playKeyById(keyId);
});

// Wire up piano keys (click -> sound + staff)
setPianoKeys(displayPitch);
