import { useState } from 'react';
import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { useTimer } from '../hooks/useTimer';
import { getPresent } from '../hooks/getPresent';
import Timer from '../components/Timer';
import TimerControls from '../components/TimerControls';
import TimeSettingsModal from '../components/TimeSettingsModal';
import YieldModal from '../components/YieldModal';
import Flag from '../components/Flag';
import type { Committee } from '../types';
import SortableQueue from '../components/SortableQueue';
import SpeakerSpotlight from '../components/SpeakerSpotlight';
import type { TimerApi } from '../hooks/useTimer';

// Quita tildes y mayúsculas para que "belgica" encuentre "Bélgica"
const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SpeakersPage({ committee }: { committee: Committee }) {
  const {
    speakerSeconds, setSpeakerSeconds,
    currentSpeaker, queue,
    addSpeaker, nextSpeaker, removeFromQueue, reorderQueue, yieldTo, startSpeech,
  } = useSession();
  const { t, countryName } = useT();
  const present = getPresent(committee);
  const timer = useTimer(speakerSeconds);

  const [modal, setModal] = useState<'settings' | 'yield' | null>(null);
  const [query, setQuery] = useState('');

  const taken = new Set([currentSpeaker, ...queue]);
  const candidates = present.filter((c) => norm(countryName(c.id)).includes(norm(query)));

  const flagOf = (id: string) => countries[id]?.flag ?? id;
  const [spotKey, setSpotKey] = useState(0);

  const handleNext = () => {
    const wasRunning = timer.isRunning;
    const hasNext = queue.length > 0;
    nextSpeaker();
    if (wasRunning) timer.restart();
    else timer.reset();
    if (wasRunning && hasNext) {
      setSpotKey((k) => k + 1);
      startSpeech(); // el siguiente orador empieza a hablar ya
    }
  };

  const controlsTimer: TimerApi = {
    ...timer,
    toggle: () => {
      const firstPlay = !timer.isRunning && timer.remainingMs === timer.durationMs;
      if (firstPlay && currentSpeaker) setSpotKey((k) => k + 1);
      // Al arrancar el contador, se cuenta el turno (solo una vez por turno)
      if (!timer.isRunning && timer.remainingMs > 0) startSpeech();
      timer.toggle();
    },
  };

  return (
    <div className="two-col">
      <SpeakerSpotlight countryId={currentSpeaker} playKey={spotKey} />
      {/* Columna izquierda: temporizador y lista */}
      <section className="card">
        <Timer timer={timer} />
        <TimerControls
          timer={controlsTimer}
          onSettings={() => setModal('settings')}
          extra={{ icon: '⇄', label: t.yieldTime, onClick: () => setModal('yield'), disabled: !currentSpeaker }}
        />

        <div className="row-between">
          <h3 style={{ margin: 0 }}>{t.currentSpeaker}</h3>
          <button className="btn btn-outline" onClick={handleNext} disabled={!currentSpeaker}>
            {t.nextSpeaker}
          </button>
        </div>

        <div className="row" style={{ minHeight: 48 }}>
          {currentSpeaker ? (
            <>
              <Flag code={flagOf(currentSpeaker)} size={44} />
              <strong style={{ fontSize: '1.2rem' }}>{countryName(currentSpeaker)}</strong>
            </>
          ) : (
            <span style={{ color: '#999' }}>{t.addSpeakers}</span>
          )}
        </div>

        <h3>{t.upcomingSpeakers}</h3>
        <SortableQueue queue={queue} onReorder={reorderQueue} onRemove={removeFromQueue} />
      </section>

      {/* Columna derecha: añadir orador */}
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
              onClick={() => addSpeaker(c.id)}
            >
              <Flag code={c.flag} />
              {countryName(c.id)}
            </button>
          ))}
        </div>
      </aside>

      {modal === 'settings' && (
        <TimeSettingsModal
          title={t.timePerSpeaker}
          initialSeconds={speakerSeconds}
          onSave={(s) => {
            setSpeakerSeconds(s);
            timer.setDuration(s);
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'yield' && (
        <YieldModal
          committee={committee}
          current={currentSpeaker}
          onPick={yieldTo}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}