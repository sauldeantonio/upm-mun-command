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

// Quita tildes y mayúsculas para que "belgica" encuentre "Bélgica"
const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SpeakersPage({ committee }: { committee: Committee }) {
  const {
    speakerSeconds, setSpeakerSeconds,
    currentSpeaker, queue,
    addSpeaker, nextSpeaker, removeFromQueue, moveInQueue,
  } = useSession();
  const { t, countryName } = useT();
  const present = getPresent(committee);
  const timer = useTimer(speakerSeconds);

  const [modal, setModal] = useState<'settings' | 'yield' | null>(null);
  const [query, setQuery] = useState('');

  const taken = new Set([currentSpeaker, ...queue]);
  const candidates = present.filter((c) => norm(countryName(c.id)).includes(norm(query)));

  const flagOf = (id: string) => countries[id]?.flag ?? id;

  const handleNext = () => {
    const wasRunning = timer.isRunning;
    nextSpeaker();
    if (wasRunning) timer.restart(); // sigue corriendo con el tiempo completo
    else timer.reset();              // si estaba parado, queda listo pero parado
  };

  return (
    <div className="two-col">
      {/* Columna izquierda: temporizador y lista */}
      <section className="card">
        <Timer timer={timer} />
        <TimerControls
          timer={timer}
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
        {queue.map((id, i) => (
          <div className="row" key={id}>
            <span style={{ width: 24, color: '#888' }}>{i + 1}</span>
            <Flag code={flagOf(id)} />
            <span style={{ flex: 1 }}>{countryName(id)}</span>
            <button className="btn btn-gray btn-icon" title={t.moveUp} disabled={i === 0} onClick={() => moveInQueue(i, -1)}>↑</button>
            <button className="btn btn-gray btn-icon" title={t.moveDown} disabled={i === queue.length - 1} onClick={() => moveInQueue(i, 1)}>↓</button>
            <button className="btn btn-dark btn-icon" title={t.remove} onClick={() => removeFromQueue(id)}>✕</button>
          </div>
        ))}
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
      {modal === 'yield' && <YieldModal committee={committee} onClose={() => setModal(null)} />}
    </div>
  );
}