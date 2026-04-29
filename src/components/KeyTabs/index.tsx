import type { NoteKey } from '../../types/chord';

const KEYS: NoteKey[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface KeyTabsProps {
  value: NoteKey;
  onChange: (value: NoteKey) => void;
}

export default function KeyTabs({ value, onChange }: KeyTabsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`min-w-[44px] px-3 py-1.5 rounded-lg text-sm font-semibold transition-all border ${
            value === key
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400 hover:text-blue-600'
          }`}
        >
          {key}
        </button>
      ))}
    </div>
  );
}
