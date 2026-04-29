import { useState } from 'react';
import type { InstrumentType, NoteKey } from './types/chord';
import { getChords } from './data/chords';
import InstrumentTabs from './components/InstrumentTabs';
import KeyTabs from './components/KeyTabs';
import ChordCard from './components/ChordCard';
import DrumMachine from './components/DrumMachine';

export default function App() {
  const [instrument, setInstrument] = useState<InstrumentType>('acoustic');
  const [key, setKey] = useState<NoteKey>('C');

  const chords = getChords(instrument, key);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-900 mb-4">Chord Guide</h1>
          <InstrumentTabs value={instrument} onChange={setInstrument} />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {instrument !== 'drums' && (
          <div className="mb-6 sticky top-[121px] z-10 bg-gray-50 py-2 -mx-4 px-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Key</p>
            <KeyTabs value={key} onChange={setKey} />
          </div>
        )}

        {instrument === 'drums' ? (
          <DrumMachine />
        ) : chords.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {chords.map((chord) => (
              <ChordCard key={chord.label + chord.type} chord={chord} instrument={instrument} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <p className="text-lg">코드 데이터가 없습니다.</p>
            <p className="text-sm mt-1">{key}키 {instrument} 코드를 준비 중입니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
