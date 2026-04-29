// 기타/일렉 표준 튜닝 개방현 주파수 [lowE, A, D, G, B, highE]
const GUITAR_OPEN = [82.41, 110.00, 146.83, 196.00, 246.94, 329.63];
// 베이스 표준 튜닝 [E, A, D, G]
const BASS_OPEN = [41.20, 55.00, 73.42, 98.00];

const NOTE_FREQ: Record<string, number> = {
  C: 261.63, 'C#': 277.18, D: 293.66, 'D#': 311.13,
  E: 329.63, F: 349.23, 'F#': 369.99, G: 392.00,
  'G#': 415.30, A: 440.00, 'A#': 466.16, B: 493.88,
};

const ENHARMONIC: Record<string, string> = {
  'C♭': 'B', 'D♭': 'C#', 'E♭': 'D#', 'F♭': 'E',
  'G♭': 'F#', 'A♭': 'G#', 'B♭': 'A#', 'B♭♭': 'A',
};

function noteToFreq(note: string): number | null {
  const key = ENHARMONIC[note] ?? note;
  return NOTE_FREQ[key] ?? null;
}

function fretFreq(openFreq: number, fret: number): number {
  return openFreq * Math.pow(2, fret / 12);
}

let ctx: AudioContext | null = null;

export function getAudioCtx(): AudioContext {
  if (!ctx || ctx.state === 'closed') ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// ─── 통기타 ───────────────────────────────────────────────────────────────────

function playAcousticString(audioCtx: AudioContext, freq: number, time: number) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.value = freq;
  filter.type = 'lowpass';
  filter.frequency.value = 2200;
  filter.Q.value = 0.8;

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  gain.gain.setValueAtTime(0.18, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 1.8);

  osc.start(time);
  osc.stop(time + 1.8);
}

// ─── 일렉 ─────────────────────────────────────────────────────────────────────

function makeDistortion(audioCtx: AudioContext): WaveShaperNode {
  const shaper = audioCtx.createWaveShaper();
  const n = 256;
  const curve = new Float32Array(n);
  const k = 50;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((Math.PI + k) * x) / (Math.PI + k * Math.abs(x));
  }
  shaper.curve = curve;
  shaper.oversample = '4x';
  return shaper;
}

function playElectricString(audioCtx: AudioContext, freq: number, time: number) {
  const osc = audioCtx.createOscillator();
  const distortion = makeDistortion(audioCtx);
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.value = freq;
  filter.type = 'lowpass';
  filter.frequency.value = 3500;

  osc.connect(distortion);
  distortion.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  gain.gain.setValueAtTime(0.08, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 2.5);

  osc.start(time);
  osc.stop(time + 2.5);
}

// ─── 베이스 ───────────────────────────────────────────────────────────────────

function playBassString(audioCtx: AudioContext, freq: number, time: number) {
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc1.type = 'sine';
  osc1.frequency.value = freq;
  osc2.type = 'sawtooth';
  osc2.frequency.value = freq;

  const g1 = audioCtx.createGain();
  const g2 = audioCtx.createGain();
  g1.gain.value = 0.7;
  g2.gain.value = 0.3;

  filter.type = 'lowpass';
  filter.frequency.value = 600;

  osc1.connect(g1); g1.connect(filter);
  osc2.connect(g2); g2.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  gain.gain.setValueAtTime(0.4, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 2.0);

  osc1.start(time); osc1.stop(time + 2.0);
  osc2.start(time); osc2.stop(time + 2.0);
}

// ─── 건반 ─────────────────────────────────────────────────────────────────────

function playPianoNote(audioCtx: AudioContext, freq: number, time: number) {
  const harmonics = [1, 2, 3, 4, 6];
  const amps     = [0.5, 0.25, 0.12, 0.06, 0.03];

  harmonics.forEach((h, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * h;

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const vol = amps[i];
    gain.gain.setValueAtTime(vol, time);
    gain.gain.setValueAtTime(vol * 0.6, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 2.5);

    osc.start(time);
    osc.stop(time + 2.5);
  });
}

// ─── 공개 API ─────────────────────────────────────────────────────────────────

const STRUM_DELAY = 0.035; // 줄 간 스트럼 간격 (초)

export function playGuitarChord(strings: number[], type: 'acoustic' | 'electric' = 'acoustic') {
  const audioCtx = getAudioCtx();
  const now = audioCtx.currentTime;
  strings.forEach((fret, i) => {
    if (fret === -1) return;
    const freq = fret === 0 ? GUITAR_OPEN[i] : fretFreq(GUITAR_OPEN[i], fret);
    const t = now + i * STRUM_DELAY;
    type === 'electric' ? playElectricString(audioCtx, freq, t) : playAcousticString(audioCtx, freq, t);
  });
}

export function playBassChord(strings: number[]) {
  const audioCtx = getAudioCtx();
  const now = audioCtx.currentTime;
  strings.forEach((fret, i) => {
    if (fret === -1) return;
    const freq = fret === 0 ? BASS_OPEN[i] : fretFreq(BASS_OPEN[i], fret);
    playBassString(audioCtx, freq, now + i * STRUM_DELAY);
  });
}

export function playKeyboardChord(notes: string[]) {
  const audioCtx = getAudioCtx();
  const now = audioCtx.currentTime;
  notes.forEach(note => {
    const freq = noteToFreq(note);
    if (freq) playPianoNote(audioCtx, freq, now);
  });
}
