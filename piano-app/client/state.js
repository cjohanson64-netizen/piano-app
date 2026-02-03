export const state = {
  currentInstrument: "sine",
  currentTempo: 120,
  isPlaying: false,
  melody: [],
};

export function setInstrument(newInstrument) {
  state.currentInstrument = newInstrument;
}

export function addPitchToMelody(pitch) {
  const pitchObject = {
    id: crypto.randomUUID(),
    pitch: String(pitch).trim(),
  };
  state.melody.push(pitchObject);
}

export function updateTempo(e) {
  const raw = e?.currentTarget?.value ?? e;
  const n = Number(raw);

  if (!Number.isFinite(n)) return;

  // clamp 120–240
  state.currentTempo = Math.min(240, Math.max(120, n));
}
