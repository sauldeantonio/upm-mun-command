import type { TimerApi } from '../hooks/useTimer';

function format(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Timer({ timer, big = false }: { timer: TimerApi; big?: boolean }) {
  const { remainingMs, durationMs } = timer;
  return (
    <div className="timer-box">
      <div
        style={{
          fontSize: big ? '4rem' : '3.5rem',
          fontVariantNumeric: 'tabular-nums',
          color: remainingMs === 0 ? '#c0392b' : 'inherit',
        }}
      >
        {format(remainingMs)} / {format(durationMs)}
      </div>
    </div>
  );
}