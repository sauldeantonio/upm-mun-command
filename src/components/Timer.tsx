import type { TimerApi } from '../hooks/useTimer';

function format(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

type Props = {
  timer: TimerApi;
  big?: boolean; // para el contador grande de Mod
};

export default function Timer({ timer, big = false }: Props) {
  const { remainingMs, durationMs, isRunning, toggle, reset } = timer;

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontSize: big ? '4rem' : '3rem',
          fontVariantNumeric: 'tabular-nums',
          color: remainingMs === 0 ? '#c0392b' : 'inherit',
        }}
      >
        {format(remainingMs)} / {format(durationMs)}
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        <button onClick={toggle}>{isRunning ? 'Pausar' : 'Iniciar'}</button>
        <button onClick={reset}>Reiniciar</button>
      </div>
    </div>
  );
}