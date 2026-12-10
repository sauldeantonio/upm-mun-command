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

const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SinglePage({ committee }: { committee: Committee }) {
  const { singleSeconds, setSingleSeconds, singleSpeaker, setSingleSpeaker } = useSession();
  const { t, countryName } = useT();
  const present = getPresent(committee);
  const timer = useTimer(singleSeconds);

  const [modal, setModal] = useState<'settings' | 'yield' | null>(null);
  const [query, setQuery] = useState('');

  const candidates = present.filter((c) => norm(countryName(c.id)).includes(norm(query)));
  const flagOf = (id: string) => countries[id]?.flag ?? id;

  // Elegir un orador nuevo: sustituye al actual y reinicia el contador.
  // Si estaba corriendo, sigue corriendo con el tiempo completo.
  const choose = (id: string) => {
    const wasRunning = timer.isRunning;
    setSingleSpeaker(id);
    if (wasRunning) timer.restart();
    else timer.reset();
  };

  return (
    <div className="two-col">
      <section className="card">
        <Timer timer={timer} />
        <TimerControls
          timer={timer}
          onSettings={() => setModal('settings')}
          extra={{ icon: '⇄', label: t.yieldTime, onClick: () => setModal('yield'), disabled: !singleSpeaker }}
        />

        <h3 style={{ margin: 0 }}>{t.currentSpeaker}</h3>
        <div className="row" style={{ minHeight: 64 }}>
          {singleSpeaker ? (
            <>
              <Flag code={flagOf(singleSpeaker)} size={56} />
              <strong style={{ fontSize: '1.5rem' }}>{countryName(singleSpeaker)}</strong>
            </>
          ) : (
            <span style={{ color: '#999' }}>{t.addSpeakers}</span>
          )}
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
              disabled={c.id === singleSpeaker}
              onClick={() => choose(c.id)}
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
          initialSeconds={singleSeconds}
          onSave={(s) => {
            setSingleSeconds(s);
            timer.setDuration(s); // reinicia y deja en pausa
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'yield' && (
        <YieldModal
          committee={committee}
          current={singleSpeaker}
          onPick={setSingleSpeaker} // cede: cambia el orador, el contador sigue
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}