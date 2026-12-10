import { useEffect, useState } from 'react';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { useTimer } from '../hooks/useTimer';
import Timer from '../components/Timer';
import TimerControls from '../components/TimerControls';
import TimeSettingsModal from '../components/TimeSettingsModal';

export default function UnmodPage() {
  const { activeMotion, unmodSeconds, setUnmodSeconds } = useSession();
  const { t } = useT();

  // Engloba No moderado y Custom
  const unmod = activeMotion && activeMotion.kind !== 'mod' ? activeMotion : null;

  const timer = useTimer(unmodSeconds);
  const { setDuration } = timer;

  const [modal, setModal] = useState<'settings' | 'extend' | null>(null);

  // Al aprobarse una moción no moderada nueva, el contador se carga con su duración
  useEffect(() => {
    if (!unmod) return;
    setDuration(unmod.durationSec);
    // Solo debe ejecutarse al cambiar de moción
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unmod?.id]);

  return (
    <div className="card" style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>
        {unmod?.kind === 'custom' && unmod.topic ? unmod.topic : t.unmodCaucus}
      </h2>

      <Timer timer={timer} size={5} />

      <TimerControls
        timer={timer}
        onSettings={() => setModal('settings')}
        extra={{ icon: '+', label: t.extendTime, onClick: () => setModal('extend') }}
      />

      {modal === 'settings' && (
        <TimeSettingsModal
          title={t.duration}
          initialSeconds={Math.round(timer.durationMs / 1000)}
          onSave={(s) => {
            setUnmodSeconds(s);
            setDuration(s); // reinicia y deja en pausa, haya cambiado algo o no
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'extend' && (
        <TimeSettingsModal
          title={t.extendTime}
          initialSeconds={60}
          onSave={(s) => timer.extend(s)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}