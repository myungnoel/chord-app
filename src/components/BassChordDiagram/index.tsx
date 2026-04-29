interface BassChordDiagramProps {
  strings: number[];
}

const BASS_STRINGS = ['E', 'A', 'D', 'G'] as const;

const STRING_COUNT = 4;
const FRET_COUNT = 5;
const PADDING = { top: 36, right: 12, bottom: 12, left: 20 };
const STRING_SPACING = 26;
const FRET_SPACING = 22;
const NUT_HEIGHT = 5;

const WIDTH = PADDING.left + (STRING_COUNT - 1) * STRING_SPACING + PADDING.right;
const HEIGHT = PADDING.top + FRET_COUNT * FRET_SPACING + PADDING.bottom;

export default function BassChordDiagram({ strings }: BassChordDiagramProps) {
  let rootIdx = -1;
  let rootFret = 0;
  for (let i = 0; i < strings.length; i++) {
    if (strings[i] !== -1) { rootIdx = i; rootFret = strings[i]; break; }
  }
  if (rootIdx === -1) return null;

  const isOpen = rootFret === 0;
  const startFret = isOpen ? 1 : Math.max(1, rootFret - 1);
  const showNut = startFret === 1;

  const left = PADDING.left;
  const right = left + (STRING_COUNT - 1) * STRING_SPACING;
  const top = PADDING.top;

  return (
    <svg
      width="100%"
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block mx-auto"
    >
      {/* String name labels */}
      {BASS_STRINGS.map((name, i) => (
        <text
          key={name}
          x={left + i * STRING_SPACING}
          y={top - NUT_HEIGHT - 10}
          textAnchor="middle"
          fontSize={9}
          fill="#9ca3af"
        >
          {name}
        </text>
      ))}

      {/* Nut or position label */}
      {showNut ? (
        <rect x={left} y={top - NUT_HEIGHT} width={(STRING_COUNT - 1) * STRING_SPACING} height={NUT_HEIGHT} fill="#1f2937" rx={1} />
      ) : (
        <text x={left - 4} y={top + FRET_SPACING / 2 + 4} textAnchor="end" fontSize={9} fill="#6b7280">
          {startFret}fr
        </text>
      )}

      {/* Fret lines */}
      {Array.from({ length: FRET_COUNT + 1 }).map((_, i) => (
        <line
          key={i}
          x1={left} y1={top + i * FRET_SPACING}
          x2={right} y2={top + i * FRET_SPACING}
          stroke="#d1d5db" strokeWidth={i === 0 ? 1 : 0.75}
        />
      ))}

      {/* String lines */}
      {Array.from({ length: STRING_COUNT }).map((_, i) => (
        <line
          key={i}
          x1={left + i * STRING_SPACING} y1={top}
          x2={left + i * STRING_SPACING} y2={top + FRET_COUNT * FRET_SPACING}
          stroke="#9ca3af" strokeWidth={0.75}
        />
      ))}

      {/* Root note: open circle above nut */}
      {isOpen && (
        <circle
          cx={left + rootIdx * STRING_SPACING}
          cy={top - NUT_HEIGHT - 8}
          r={5}
          fill="none"
          stroke="#1d4ed8"
          strokeWidth={1.5}
        />
      )}

      {/* Root note: fretted dot */}
      {!isOpen && (
        <circle
          cx={left + rootIdx * STRING_SPACING}
          cy={top + (rootFret - startFret + 0.5) * FRET_SPACING}
          r={8}
          fill="#1d4ed8"
        />
      )}
    </svg>
  );
}
