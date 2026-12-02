import type { TimerApi } from '../hooks/useTimer';
import { useT } from '../i18n';

type Extra = { icon: string; label: string; onClick: () => void; disabled?: boolean };

type Props = {
  timer: TimerApi;
  onSettings: () => void;
  extra?: Extra; // primer botón opcional: ceder tiempo (oradores) o extender (mod/unmod)
};

export default function TimerControls({ timer, onSettings, extra }: Props) {
  const { t } = useT();
  const { isRunning, toggle, reset } = timer;

  return (
    <div className="controls">
      {extra && (
        <button className="btn btn-dark" title={extra.label} disabled={extra.disabled} onClick={extra.onClick}>
          {extra.icon}
        </button>
      )}
      <button className="btn btn-gray" title={t.settings} onClick={onSettings}>⚙</button>
      <button className="btn btn-outline" title={t.reset} onClick={reset}>↻</button>
      <button className="btn btn-primary" title={isRunning ? t.pause : t.start} onClick={toggle}>
        {isRunning ? '⏸' : '▶'}
      </button>
    </div>
  );
}