import type { TimerApi } from '../hooks/useTimer';
import { useT } from '../i18n';

export type Extra = { icon: string; label: string; onClick: () => void; disabled?: boolean };

function SwapButton({
  className,
  icon,
  label,
  onClick,
  disabled,
}: {
  className: string;
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button className={`btn btn-swap ${className}`} aria-label={label} disabled={disabled} onClick={onClick}>
      <span className="swap-icon">{icon}</span>
      <span className="swap-label">{label}</span>
    </button>
  );
}

type Props = {
  timer: TimerApi;
  onSettings: () => void;
  settingsLabel?: string; // texto del botón de ajustes (por defecto, "Tiempo por orador")
  extra?: Extra | Extra[];
};

export default function TimerControls({ timer, onSettings, settingsLabel, extra }: Props) {
  const { t } = useT();
  const { isRunning, toggle, reset } = timer;
  const extras = extra ? (Array.isArray(extra) ? extra : [extra]) : [];

  return (
    <div className="controls">
      {extras.map((e) => (
        <SwapButton key={e.label} className="btn-dark" icon={e.icon} label={e.label} disabled={e.disabled} onClick={e.onClick} />
      ))}
      <SwapButton className="btn-gray" icon="⚙" label={settingsLabel ?? t.timePerSpeaker} onClick={onSettings} />
      <SwapButton className="btn-outline" icon="↻" label={t.reset} onClick={reset} />
      <SwapButton
        className="btn-primary"
        icon={isRunning ? '⏸' : '▶'}
        label={isRunning ? t.pause : t.start}
        onClick={toggle}
      />
    </div>
  );
}