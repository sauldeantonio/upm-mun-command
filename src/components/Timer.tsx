import type { TimerApi } from '../hooks/useTimer';

function format(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Timer({ timer, size = 3.5 }: { timer: TimerApi; size?: number }) {
  const { remainingMs, durationMs } = timer;
  return (
    <div className="timer-box">
      <div
        style={{
          fontSize: `${size * 1.15}rem`,
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
          fontWeight: 500,
          color: remainingMs === 0 ? '#c0392b' : 'inherit',
        }}
      >
        {format(remainingMs)} / {format(durationMs)}
      </div>
    </div>
  );
}