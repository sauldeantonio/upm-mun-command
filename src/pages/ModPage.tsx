import { useEffect, useState } from 'react';
import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { useTimer } from '../hooks/useTimer';
import type { TimerApi } from '../hooks/useTimer';
import { getPresent } from '../hooks/getPresent';
import Timer from '../components/Timer';
import TimerControls from '../components/TimerControls';
import TimeSettingsModal from '../components/TimeSettingsModal';
import ModSettingsModal from '../components/ModSettingsModal';
import SortableQueue from '../components/SortableQueue';
import Flag from '../components/Flag';
import type { Committee } from '../types';
import SpeakerSpotlight from '../components/SpeakerSpotlight';

const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function ModPage({ committee }: { committee: Committee }) {
  const {
    activeMotion,
    modTopic, modTotalSeconds, modSpeakerSeconds, setModSettings,
    modCurrent, modQueue,
    addModSpeaker, nextModSpeaker, removeFromModQueue, reorderModQueue,
  } = useSession();
  const { t, countryName } = useT();
  const present = getPresent(committee);

  // Solo hay "moción de mod en curso" si la aprobada es de ese tipo
  const mod = activeMotion?.kind === 'mod' ? activeMotion : null;

  const total = useTimer(modTotalSeconds);
  const speaker = useTimer(modSpeakerSeconds);
  const { setDuration: setTotalDuration } = total;
  const { setDuration: setSpeakerDuration } = speaker;

  const [modal, setModal] = useState<'settings' | 'extend' | null>(null);
  const [query, setQuery] = useState('');
  const [spotKey, setSpotKey] = useState(0);

  // Cuando se aprueba una moción moderada nueva, los contadores se cargan con sus datos
  useEffect(() => {
    if (!mod) return;
    setTotalDuration(mod.durationSec);
    setSpeakerDuration(mod.speakerSec ?? 60);
    // Solo debe ejecutarse al cambiar de moción, no al editar los ajustes a mano
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id]);

  // Si se acaba el tiempo total del caucus, el contador del orador también se detiene
  useEffect(() => {
    if (total.remainingMs === 0 && speaker.isRunning) speaker.pause();
  }, [total.remainingMs, speaker.isRunning, speaker.pause]);

  // Un solo botón de inicio/pausa que controla los dos contadores a la vez
  const running = total.isRunning;

  const toggle = () => {
    if (running) {
      total.pause();
      if (speaker.isRunning) speaker.pause();
    } else if (total.remainingMs > 0) {
      // Primer play de una intervención: el contador del orador está completo
      const firstPlay = speaker.remainingMs === speaker.durationMs;
      if (firstPlay && modCurrent) setSpotKey((k) => k + 1);
      total.start();
      speaker.start();
    }
  };

  // Reiniciar: el tiempo del orador vuelve a estar completo y todo queda en pausa
  const reset = () => {
    if (total.isRunning) total.pause();
    speaker.reset();
  };

  const controlsTimer: TimerApi = { ...speaker, isRunning: running, toggle, reset };

  const handleNext = () => {
    const keepRunning = total.isRunning;
    const hasNext = modQueue.length > 0;
    nextModSpeaker();
    if (keepRunning) speaker.restart();
    else speaker.reset();
    // Si el caucus corría, el siguiente orador empieza a hablar ya
    if (keepRunning && hasNext) setSpotKey((k) => k + 1);
  };

  // Guardar ajustes: solo se tocan los contadores cuyo valor ha cambiado,
  // para que editar solo el tema no interrumpa un caucus en marcha
  const handleSaveSettings = (v: { topic: string; totalSeconds: number; speakerSeconds: number }) => {
    setModSettings(v);
    total.setDuration(v.totalSeconds);
    speaker.setDuration(v.speakerSeconds);
  };

  const taken = new Set([modCurrent, ...modQueue]);
  const candidates = present.filter((c) => norm(countryName(c.id)).includes(norm(query)));
  const flagOf = (id: string) => countries[id]?.flag ?? id;

  return (
    <div className="two-col">
      <SpeakerSpotlight countryId={modCurrent} playKey={spotKey} />
      <section className="card">
        <h2 style={{ marginTop: 0 }}>{modTopic || t.topicLabel}</h2>

        <div style={{ display: 'grid', gap: 12 }}>
          <Timer timer={total} size={2} />
          <Timer timer={speaker} size={4.5} />
        </div>

        <TimerControls
          timer={controlsTimer}
          onSettings={() => setModal('settings')}
          extra={{ icon: '+', label: t.extendTime, onClick: () => setModal('extend') }}
        />

        <div className="row-between">
          <h3 style={{ margin: 0 }}>{t.currentSpeaker}</h3>
          <button className="btn btn-outline" onClick={handleNext} disabled={!modCurrent}>
            {t.nextSpeaker}
          </button>
        </div>

        <div className="row" style={{ minHeight: 48 }}>
          {modCurrent ? (
            <>
              <Flag code={flagOf(modCurrent)} size={44} />
              <strong style={{ fontSize: '1.2rem' }}>{countryName(modCurrent)}</strong>
            </>
          ) : (
            <span style={{ color: '#999' }}>{t.addSpeakers}</span>
          )}
        </div>

        <h3>{t.upcomingSpeakers}</h3>
        <div style={{ maxHeight: '30vh', overflowY: 'auto' }}>
          <SortableQueue queue={modQueue} onReorder={reorderModQueue} onRemove={removeFromModQueue} />
        </div>
      </section>

      <aside className="card">
        <h2 style={{ margin: 0 }}>{t.addSpeaker}</h2>
        <input
          className="search"
          placeholder={t.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
          {present.length === 0 && <p style={{ color: '#888' }}>{t.noPresent}</p>}
          {candidates.map((c) => (
            <button
              key={c.id}
              className="list-item"
              disabled={taken.has(c.id)}
              onClick={() => addModSpeaker(c.id)}
            >
              <Flag code={c.flag} />
              {countryName(c.id)}
            </button>
          ))}
        </div>
      </aside>

      {modal === 'settings' && (
        <ModSettingsModal
          initial={{
            topic: modTopic,
            totalSeconds: Math.round(total.durationMs / 1000),
            speakerSeconds: modSpeakerSeconds,
          }}
          onSave={handleSaveSettings}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'extend' && (
        <TimeSettingsModal
          title={t.extendTime}
          initialSeconds={60}
          onSave={(s) => total.extend(s)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}