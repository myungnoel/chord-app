import type { Barre } from '../../types/chord';

interface ChordDiagramProps {
  strings: number[];
  startFret?: number;
  barre?: Barre;
}

const STRING_COUNT = 6;
const FRET_COUNT = 5;
const PADDING = { top: 32, right: 12, bottom: 12, left: 12 };
const STRING_SPACING = 22;
const FRET_SPACING = 22;

const WIDTH = PADDING.left + (STRING_COUNT - 1) * STRING_SPACING + PADDING.right;
const HEIGHT = PADDING.top + FRET_COUNT * FRET_SPACING + PADDING.bottom;

const NUT_HEIGHT = 5;

export default function ChordDiagram({ strings, startFret = 1, barre }: ChordDiagramProps) {
  const fretboardLeft = PADDING.left;
  const fretboardRight = PADDING.left + (STRING_COUNT - 1) * STRING_SPACING;
  const fretboardTop = PADDING.top;

  const showNut = startFret === 1;

  return (
    <svg
      width="100%"
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block mx-auto"
    >
      {/* Nut or start fret indicator */}
      {showNut ? (
        <rect
          x={fretboardLeft}
          y={fretboardTop - NUT_HEIGHT}
          width={(STRING_COUNT - 1) * STRING_SPACING}
          height={NUT_HEIGHT}
          fill="#1f2937"
          rx={1}
        />
      ) : (
        <text
          x={fretboardLeft - 6}
          y={fretboardTop + FRET_SPACING / 2 + 4}
          textAnchor="end"
          fontSize={10}
          fill="#6b7280"
        >
          {startFret}fr
        </text>
      )}

      {/* Fret lines */}
      {Array.from({ length: FRET_COUNT + 1 }).map((_, i) => (
        <line
          key={i}
          x1={fretboardLeft}
          y1={fretboardTop + i * FRET_SPACING}
          x2={fretboardRight}
          y2={fretboardTop + i * FRET_SPACING}
          stroke="#d1d5db"
          strokeWidth={i === 0 ? 1 : 0.75}
        />
      ))}

      {/* String lines */}
      {Array.from({ length: STRING_COUNT }).map((_, i) => (
        <line
          key={i}
          x1={fretboardLeft + i * STRING_SPACING}
          y1={fretboardTop}
          x2={fretboardLeft + i * STRING_SPACING}
          y2={fretboardTop + FRET_COUNT * FRET_SPACING}
          stroke="#9ca3af"
          strokeWidth={0.75}
        />
      ))}

      {/* Barre */}
      {barre && (
        <rect
          x={fretboardLeft + barre.from * STRING_SPACING - 7}
          y={fretboardTop + (barre.fret - startFret) * FRET_SPACING + 5}
          width={(barre.to - barre.from) * STRING_SPACING + 14}
          height={12}
          rx={6}
          fill="#1d4ed8"
        />
      )}

      {/* Finger dots and open/muted indicators */}
      {strings.map((fret, i) => {
        const x = fretboardLeft + i * STRING_SPACING;

        if (fret === -1) {
          return (
            <g key={i}>
              <line x1={x - 5} y1={fretboardTop - 22} x2={x + 5} y2={fretboardTop - 12} stroke="#ef4444" strokeWidth={1.5} />
              <line x1={x + 5} y1={fretboardTop - 22} x2={x - 5} y2={fretboardTop - 12} stroke="#ef4444" strokeWidth={1.5} />
            </g>
          );
        }

        if (fret === 0) {
          return (
            <circle
              key={i}
              cx={x}
              cy={fretboardTop - 17}
              r={5}
              fill="none"
              stroke="#374151"
              strokeWidth={1.5}
            />
          );
        }

        const relativeFret = fret - startFret + 1;
        const cy = fretboardTop + (relativeFret - 1) * FRET_SPACING + FRET_SPACING / 2;

        if (barre && fret === barre.fret && i >= barre.from && i <= barre.to) return null;

        return (
          <circle key={i} cx={x} cy={cy} r={7} fill="#1d4ed8" />
        );
      })}
    </svg>
  );
}
