import type { InstrumentType } from '../../types/chord';

const TABS: { id: InstrumentType; label: string }[] = [
  { id: 'acoustic', label: '통기타' },
  { id: 'electric', label: '일렉' },
  { id: 'bass', label: '베이스' },
  { id: 'keyboard', label: '건반' },
  { id: 'drums', label: '드럼' },
];

interface InstrumentTabsProps {
  value: InstrumentType;
  onChange: (value: InstrumentType) => void;
}

export default function InstrumentTabs({ value, onChange }: InstrumentTabsProps) {
  return (
    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            value === tab.id
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
