export type InstrumentType = 'acoustic' | 'electric' | 'bass' | 'keyboard' | 'drums';

export type NoteKey =
  | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F'
  | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type ChordType =
  | 'major' | 'minor' | '7' | 'maj7' | 'm7'
  | 'add9' | 'sus2' | 'sus4' | 'dim' | 'aug'
  | '6' | 'm6' | 'dim7' | 'm7b5' | '5';

export interface Barre {
  fret: number;
  from: number; // string index (0 = low E)
  to: number;
}

export interface GuitarChord {
  type: ChordType;
  label: string;       // e.g. "Cm7"
  fullName: string;    // e.g. "C Minor 7th"
  strings: number[];   // 6 elements: -1=muted, 0=open, n=fret
  startFret?: number;  // fret shown at top (default 1)
  barre?: Barre;
}

export interface BassChord {
  type: ChordType;
  label: string;
  fullName: string;
  strings: number[];   // 4 elements: [E, A, D, G]
  startFret?: number;
  barre?: Barre;
}

export interface KeyboardChord {
  type: ChordType;
  label: string;
  fullName: string;
  notes: string[];     // e.g. ['C', 'E', 'G']
}
