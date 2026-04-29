interface KeyboardDiagramProps {
  notes: string[];
}

const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_KEYS: Record<string, number> = { 'C#': 1, 'D#': 2, 'F#': 4, 'G#': 5, 'A#': 6 };

const KEY_WIDTH = 18;
const KEY_HEIGHT = 60;
const BLACK_WIDTH = 12;
const BLACK_HEIGHT = 38;
const OCTAVES = 2;

const TOTAL_WHITE = WHITE_KEYS.length * OCTAVES;
const WIDTH = TOTAL_WHITE * KEY_WIDTH + 2;
const HEIGHT = KEY_HEIGHT + 16;

export default function KeyboardDiagram({ notes }: KeyboardDiagramProps) {
  const normalizedNotes = notes.map((n) => n.replace('b', '#').toUpperCase()).map((n) => {
    const enharmonic: Record<string, string> = { 'DB': 'C#', 'EB': 'D#', 'GB': 'F#', 'AB': 'G#', 'BB': 'A#' };
    return enharmonic[n] ?? n;
  });

  const isActive = (note: string) => normalizedNotes.includes(note);

  return (
    <svg
      width="100%"
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      className="block mx-auto"
    >
      {/* White keys */}
      {Array.from({ length: OCTAVES }).flatMap((_, octave) =>
        WHITE_KEYS.map((note, i) => {
          const x = (octave * WHITE_KEYS.length + i) * KEY_WIDTH + 1;
          const active = isActive(note);
          return (
            <rect
              key={`w-${octave}-${note}`}
              x={x}
              y={0}
              width={KEY_WIDTH - 1}
              height={KEY_HEIGHT}
              rx={2}
              fill={active ? '#3b82f6' : '#ffffff'}
              stroke="#d1d5db"
              strokeWidth={0.75}
            />
          );
        })
      )}

      {/* Black keys */}
      {Array.from({ length: OCTAVES }).flatMap((_, octave) =>
        Object.entries(BLACK_KEYS).map(([note, pos]) => {
          const x = (octave * WHITE_KEYS.length + pos - 1) * KEY_WIDTH + KEY_WIDTH - BLACK_WIDTH / 2;
          const active = isActive(note);
          return (
            <rect
              key={`b-${octave}-${note}`}
              x={x}
              y={0}
              width={BLACK_WIDTH}
              height={BLACK_HEIGHT}
              rx={2}
              fill={active ? '#1d4ed8' : '#1f2937'}
            />
          );
        })
      )}

      {/* Note labels */}
      {normalizedNotes.map((note) => {
        const isBlack = note.includes('#');
        if (isBlack) return null;
        const idx = WHITE_KEYS.indexOf(note);
        if (idx === -1) return null;
        const x = idx * KEY_WIDTH + KEY_WIDTH / 2;
        return (
          <text
            key={`label-${note}`}
            x={x + 1}
            y={KEY_HEIGHT - 6}
            textAnchor="middle"
            fontSize={9}
            fill="#1d4ed8"
            fontWeight="600"
          >
            {note}
          </text>
        );
      })}
    </svg>
  );
}
