import { useState, useRef, useCallback, useEffect } from 'react';

const TRACKS = ['킥', '스네어', '하이햇'] as const;
type Track = (typeof TRACKS)[number];
type Pattern = Record<Track, boolean[]>;

const STEPS = 16;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;

const DEFAULT_PATTERN: Pattern = {
  '킥':    Array.from({ length: STEPS }, (_, i) => i % 4 === 0),
  '스네어': Array.from({ length: STEPS }, (_, i) => i % 8 === 4),
  '하이햇': Array.from({ length: STEPS }, (_, i) => i % 2 === 0),
};

function playKick(ctx: AudioContext, time: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(50, time + 0.1);
  gain.gain.setValueAtTime(1, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
  osc.start(time);
  osc.stop(time + 0.3);
}

function playSnare(ctx: AudioContext, time: number) {
  const len = Math.floor(ctx.sampleRate * 0.15);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const noiseGain = ctx.createGain();
  src.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noiseGain.gain.setValueAtTime(0.8, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  src.start(time);
  src.stop(time + 0.15);

  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.frequency.value = 180;
  oscGain.gain.setValueAtTime(0.5, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
  osc.start(time);
  osc.stop(time + 0.08);
}

function playHihat(ctx: AudioContext, time: number) {
  const len = Math.floor(ctx.sampleRate * 0.05);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 8000;
  const gain = ctx.createGain();
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.3, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  src.start(time);
  src.stop(time + 0.05);
}

export default function DrumMachine() {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [pattern, setPattern] = useState<Pattern>(DEFAULT_PATTERN);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const schedulerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visualTimeoutsRef = useRef(new Set<ReturnType<typeof setTimeout>>());
  const nextNoteTimeRef = useRef(0);
  const stepRef = useRef(0);
  const patternRef = useRef(pattern);
  const bpmRef = useRef(bpm);
  const isPlayingRef = useRef(false);

  useEffect(() => { patternRef.current = pattern; }, [pattern]);
  useEffect(() => { bpmRef.current = bpm; }, [bpm]);

  const scheduler = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !isPlayingRef.current) return;

    while (nextNoteTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD_S) {
      const step = stepRef.current;
      const time = nextNoteTimeRef.current;
      const p = patternRef.current;

      if (p['킥'][step]) playKick(ctx, time);
      if (p['스네어'][step]) playSnare(ctx, time);
      if (p['하이햇'][step]) playHihat(ctx, time);

      const delay = Math.max(0, (time - ctx.currentTime) * 1000);
      const tid = setTimeout(() => {
        visualTimeoutsRef.current.delete(tid);
        if (isPlayingRef.current) setCurrentStep(step);
      }, delay);
      visualTimeoutsRef.current.add(tid);

      nextNoteTimeRef.current += 60 / bpmRef.current / 4;
      stepRef.current = (step + 1) % STEPS;
    }

    schedulerTimerRef.current = setTimeout(scheduler, LOOKAHEAD_MS);
  }, []);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCurrentStep(-1);
    if (schedulerTimerRef.current) {
      clearTimeout(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    visualTimeoutsRef.current.forEach(clearTimeout);
    visualTimeoutsRef.current.clear();
  }, []);

  const start = useCallback(() => {
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    stepRef.current = 0;
    nextNoteTimeRef.current = ctx.currentTime;
    isPlayingRef.current = true;
    setIsPlaying(true);
    scheduler();
  }, [scheduler]);

  useEffect(() => () => stop(), [stop]);

  const toggleStep = (track: Track, step: number) => {
    setPattern(prev => ({
      ...prev,
      [track]: prev[track].map((v, i) => (i === step ? !v : v)),
    }));
  };

  const clearTrack = (track: Track) => {
    setPattern(prev => ({ ...prev, [track]: Array(STEPS).fill(false) }));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      {/* 컨트롤 */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={isPlaying ? stop : start}
          className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${
            isPlaying
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isPlaying ? '■ 정지' : '▶ 시작'}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-500">BPM</span>
          <input
            type="number"
            min={40}
            max={240}
            value={bpm}
            onChange={e => setBpm(Math.max(40, Math.min(240, Number(e.target.value))))}
            className="w-16 text-center border border-gray-300 rounded-lg px-2 py-1 text-sm font-mono"
          />
          <input
            type="range"
            min={40}
            max={240}
            value={bpm}
            onChange={e => setBpm(Number(e.target.value))}
            className="w-28"
          />
        </div>

        <button
          onClick={() => setPattern(DEFAULT_PATTERN)}
          className="ml-auto text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5"
        >
          초기화
        </button>
      </div>

      {/* 그리드 */}
      <div className="overflow-x-auto">
        <div className="min-w-[400px]">
          {/* 박자 번호 */}
          <div className="flex items-center mb-1 pl-16">
            {Array.from({ length: 4 }).map((_, g) => (
              <div key={g} className={`flex flex-1 ${g > 0 ? 'ml-1.5' : ''}`}>
                {Array.from({ length: 4 }).map((_, s) => (
                  <div key={s} className="flex-1 text-center text-[10px] text-gray-400 font-mono">
                    {s === 0 ? g + 1 : '·'}
                  </div>
                ))}
              </div>
            ))}
            <div className="w-6" />
          </div>

          {/* 재생 위치 인디케이터 */}
          <div className="flex items-center mb-2 pl-16">
            {Array.from({ length: 4 }).map((_, g) => (
              <div key={g} className={`flex flex-1 gap-0.5 ${g > 0 ? 'ml-1.5' : ''}`}>
                {Array.from({ length: 4 }).map((_, s) => {
                  const step = g * 4 + s;
                  return (
                    <div
                      key={s}
                      className={`flex-1 h-1 rounded-full transition-colors duration-75 ${
                        step === currentStep ? 'bg-blue-500' : 'bg-gray-200'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
            <div className="w-6" />
          </div>

          {/* 트랙 */}
          {TRACKS.map(track => (
            <div key={track} className="flex items-center gap-1 mb-1.5">
              <div className="w-14 text-right text-xs font-semibold text-gray-500 pr-2 shrink-0">
                {track}
              </div>
              {Array.from({ length: 4 }).map((_, g) => (
                <div key={g} className={`flex flex-1 gap-0.5 ${g > 0 ? 'ml-1.5' : ''}`}>
                  {Array.from({ length: 4 }).map((_, s) => {
                    const step = g * 4 + s;
                    const active = pattern[track][step];
                    const isCurrent = step === currentStep;
                    return (
                      <button
                        key={s}
                        onClick={() => toggleStep(track, step)}
                        className={`flex-1 h-9 rounded transition-colors duration-75 ${
                          isCurrent && active
                            ? 'bg-blue-400 ring-2 ring-blue-200'
                            : isCurrent
                            ? 'bg-blue-100'
                            : active
                            ? g % 2 === 0
                              ? 'bg-gray-700 hover:bg-gray-600'
                              : 'bg-gray-500 hover:bg-gray-400'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
              <button
                onClick={() => clearTrack(track)}
                className="w-6 text-xs text-gray-300 hover:text-red-400 shrink-0 transition-colors"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
