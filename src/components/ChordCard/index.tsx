import type { GuitarChord, BassChord, KeyboardChord, InstrumentType } from '../../types/chord';
import { CHORD_TYPE_LABELS } from '../../data/chords';
import ChordDiagram from '../ChordDiagram';
import BassChordDiagram from '../BassChordDiagram';
import KeyboardDiagram from '../KeyboardDiagram';

type AnyChord = GuitarChord | BassChord | KeyboardChord;

interface ChordCardProps {
  chord: AnyChord;
  instrument: InstrumentType;
}

export default function ChordCard({ chord, instrument }: ChordCardProps) {
  const renderDiagram = () => {
    if (instrument === 'keyboard') {
      const kc = chord as KeyboardChord;
      return <KeyboardDiagram notes={kc.notes} />;
    }
    if (instrument === 'bass') {
      const bc = chord as BassChord;
      return <BassChordDiagram strings={bc.strings} />;
    }
    const gc = chord as GuitarChord;
    return <ChordDiagram strings={gc.strings} startFret={gc.startFret} barre={gc.barre} />;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col items-center gap-3 hover:shadow-md transition-shadow">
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
