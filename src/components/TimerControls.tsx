import type { TimerApi } from '../hooks/useTimer';
import { useT } from '../i18n';

export type Extra = { icon: string; label: string; onClick: () => void; disabled?: boolean };

type Props = {
  timer: TimerApi;
  onSettings: () => void;
  extra?: Extra | Extra[]; // botones opcionales a la izquierda
};

export default function TimerControls({ timer, onSettings, extra }: Props) {
  const { t } = useT();
  const { isRunning, toggle, reset } = timer;
  const extras = extra ? (Array.isArray(extra) ? extra : [extra]) : [];

  return (
    <div className="controls">
      {extras.map((e) => (
        <button key={e.label} className="btn btn-dark" title={e.label} disabled={e.disabled} onClick={e.onClick}>
          {e.icon}
        </button>
      ))}
      <button className="btn btn-gray" title={t.settings} onClick={onSettings}>⚙</button>
      <button className="btn btn-outline" title={t.reset} onClick={reset}>↻</button>
      <button className="btn btn-primary" title={isRunning ? t.pause : t.start} onClick={toggle}>
        {isRunning ? '⏸' : '▶'}
      </button>
    </div>
  );
}