import { useState } from 'react';
import type { GuitarChord, BassChord, KeyboardChord, InstrumentType } from '../../types/chord';
import { CHORD_TYPE_LABELS } from '../../data/chords';
import ChordDiagram from '../ChordDiagram';
import BassChordDiagram from '../BassChordDiagram';
import KeyboardDiagram from '../KeyboardDiagram';
import { playGuitarChord, playBassChord, playKeyboardChord } from '../../utils/soundEngine';

type AnyChord = GuitarChord | BassChord | KeyboardChord;

interface ChordCardProps {
  chord: AnyChord;
  instrument: InstrumentType;
}

export default function ChordCard({ chord, instrument }: ChordCardProps) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = () => {
    if (instrument === 'keyboard') {
      playKeyboardChord((chord as KeyboardChord).notes);
    } else if (instrument === 'bass') {
      playBassChord((chord as BassChord).strings);
    } else {
      const gc = chord as GuitarChord;
      playGuitarChord(gc.strings, instrument === 'electric' ? 'electric' : 'acoustic');
    }
    setPlaying(true);
    setTimeout(() => setPlaying(false), 400);
  };

  const renderDiagram = () => {
    if (instrument === 'keyboard') {
      return <KeyboardDiagram notes={(chord as KeyboardChord).notes} />;
    }
    if (instrument === 'bass') {
      return <BassChordDiagram strings={(chord as BassChord).strings} />;
    }
    const gc = chord as GuitarChord;
    return <ChordDiagram strings={gc.strings} startFret={gc.startFret} barre={gc.barre} />;
  };

  return (
    <div
      onClick={handlePlay}
      className={`bg-white rounded-xl border p-4 flex flex-col items-center gap-3 cursor-pointer transition-all select-none
        ${playing
          ? 'border-blue-400 shadow-md shadow-blue-100 scale-[0.97]'
          : 'border-gray-200 hover:shadow-md hover:border-gray-300'
        }`}
    >
      <div className="text-center">
        <p className="text-lg font-bold text-gray-900">{chord.label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{CHORD_TYPE_LABELS[chord.type]}</p>
      </div>
      <div className="flex-1 flex items-center justify-center w-full">
        {renderDiagram()}
      </div>
      <p className="text-xs text-gray-400 text-center">{chord.fullName}</p>
    </div>
  );
}
