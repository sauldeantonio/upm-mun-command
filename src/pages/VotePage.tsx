import { useEffect, useState } from 'react';
import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { useTimer } from '../hooks/useTimer';
import { getPresent } from '../hooks/getPresent';
import { majorityNeeded } from '../lib/majority';
import Modal from '../components/Modal';
import Flag from '../components/Flag';
import Timer from '../components/Timer';
import TimerControls from '../components/TimerControls';
import TimeSettingsModal from '../components/TimeSettingsModal';
import VoteConfigModal from '../components/VoteConfigModal';
import type { Committee, VoteChoice } from '../types';
import SpeakerSpotlight from '../components/SpeakerSpotlight';
import type { TimerApi } from '../hooks/useTimer';

const icon: Record<VoteChoice, string> = { for: '👍', against: '👎', abstain: '✋', pass: '⏭' };

// GIF del resultado, con un emoji de respaldo si el archivo no existe
function ResultImage({ passed }: { passed: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div style={{ fontSize: '6rem', textAlign: 'center' }}>{passed ? '🎉' : '😢'}</div>;
  }
  return (
    <img
      src={passed ? '/gifs/pass.gif' : '/gifs/fail.gif'}
      alt=""
      onError={() => setFailed(true)}
      style={{ display: 'block', maxWidth: '100%', maxHeight: 260, margin: '0 auto', borderRadius: 12 }}
    />
  );
}

// Botón de dos pisos: arriba el voto normal, abajo "Con derechos"
function SplitButton({
  label, rightsLabel, bg, light, onMain, onRights,
}: {
  label: string; rightsLabel: string; bg: string; light: string;
  onMain: () => void; onRights: () => void;
}) {
  const base = {
    border: 'none', width: '100%', padding: '12px 8px', fontSize: '1rem',
    fontFamily: 'inherit', cursor: 'pointer',
  } as const;
  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', display: 'grid' }}>
      <button style={{ ...base, background: bg, color: 'white', fontWeight: 600 }} onClick={onMain}>
        {label}
      </button>
      <button style={{ ...base, background: light, color: '#222' }} onClick={onRights}>
        {rightsLabel}
      </button>
    </div>
  );
}

export default function VotePage({ committee, active }: { committee: Committee; active: boolean }) {
  const {
    vote, startVote, castVote, resetVote, attendance,
    rightsSeconds, setRightsSeconds, nextRightsSpeaker,
  } = useSession();
  const { t, countryName } = useT();
  const voters = getPresent(committee); // todas las delegaciones presentes votan
  const timer = useTimer(rightsSeconds);

  const [configOpen, setConfigOpen] = useState(false);
  const [rightsSettingsOpen, setRightsSettingsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [spotKey, setSpotKey] = useState(0);

  // Al abrir la pestaña sin votación configurada, se abre la configuración
  useEffect(() => {
    if (active && !vote) setConfigOpen(true);
  }, [active, vote]);

  const configModal = configOpen && (
    <VoteConfigModal
      initial={vote ?? { type: 'procedural', majority: 'simple' }}
      onSave={(config) => {
        startVote(config); // cambiar la configuración reinicia la votación
        setSelectedId(null);
        setDismissed(false);
        timer.reset();
      }}
      onClose={() => setConfigOpen(false)}
    />
  );

  if (!vote) {
    return (
      <div className="card" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ marginTop: 0 }}>{t.noVote}</h2>
        <button className="btn btn-primary" onClick={() => setConfigOpen(true)}>
          {t.configureVote}
        </button>
        {configModal}
      </div>
    );
  }

  const votes = vote.votes;
  const rights = vote.rights;
  const n = voters.length;
  const forN = voters.filter((v) => votes[v.id] === 'for').length;
  const againstN = voters.filter((v) => votes[v.id] === 'against').length;
  const abstainN = voters.filter((v) => votes[v.id] === 'abstain').length;
  const passN = voters.filter((v) => votes[v.id] === 'pass').length;

  // Pendientes = sin votar + los que pasaron (todavía tienen que votar)
  const remaining = n - (forN + againstN + abstainN);

  // Las abstenciones no cuentan: la mayoría se calcula sobre el resto
  const base = n - abstainN;
  const needed = majorityNeeded(base, vote.majority);

  // Pasa seguro: aunque todos los pendientes votaran en contra
  const passing = (() => {
    if (n === 0) return false;
    const worstBase = forN + againstN + remaining;
    return forN > 0 && forN >= majorityNeeded(worstBase, vote.majority);
  })();

  // No pasa seguro: ni con todos los pendientes a favor se llegaría
  const failing = (() => {
    if (n === 0) return false;
    const bestFor = forN + remaining;
    const bestBase = forN + againstN + remaining;
    return bestBase === 0 || bestFor < majorityNeeded(bestBase, vote.majority);
  })();

  const finished = n > 0 && remaining === 0;

  // Si no queda nadie sin votar, empieza la segunda ronda (las que pasaron)
  const unvotedLeft = voters.some((v) => !votes[v.id]);
  const secondRound = !unvotedLeft && passN > 0;

  // Delegación que vota: la elegida a mano, la primera sin votar o, si no, la primera que pasó
  const current =
    voters.find((v) => v.id === selectedId) ??
    voters.find((v) => !votes[v.id]) ??
    voters.find((v) => votes[v.id] === 'pass') ??
    null;

  const nextPending = (fromId: string, updated: Record<string, VoteChoice>): string | null => {
    const i = voters.findIndex((v) => v.id === fromId);
    const ordered = [...voters.slice(i + 1), ...voters.slice(0, i)];
    return (
      ordered.find((v) => !updated[v.id])?.id ??
      ordered.find((v) => updated[v.id] === 'pass')?.id ??
      null
    );
  };

  const substantive = vote.type === 'substantive';

  // Solo una P en votación sustancial puede abstenerse o pasar,
  // y quien ya pasó una vez tiene que votar a favor o en contra
  const canDefer =
    !!current && substantive && attendance[current.id] === 'P' && votes[current.id] !== 'pass';

  const cast = (choice: VoteChoice, withRights = false) => {
    if (!current) return;
    castVote(current.id, choice, withRights);
    setSelectedId(nextPending(current.id, { ...votes, [current.id]: choice }));
  };

  const reset = () => {
    resetVote();
    timer.reset();
    setSelectedId(null);
    setDismissed(false);
  };

  // Siguiente orador con derechos: si el contador corría, el siguiente empieza ya
  const handleNextRights = () => {
    const wasRunning = timer.isRunning;
    const hasNext = rights.length > 1;
    nextRightsSpeaker();
    if (wasRunning && hasNext) timer.restart();
    else timer.reset();
    // Si el contador corría, el siguiente orador empieza a hablar ya
    if (wasRunning && hasNext) setSpotKey((k) => k + 1);
  };

  // Primer play de una intervención: contador parado y con el tiempo completo
  const controlsTimer: TimerApi = {
    ...timer,
    toggle: () => {
      const firstPlay = !timer.isRunning && timer.remainingMs === timer.durationMs;
      if (firstPlay && rights[0]) setSpotKey((k) => k + 1);
      timer.toggle();
    },
  };

  const pct = (x: number) => (n ? `${(x / n) * 100}%` : '0%');
  const show = (x: number) => (hidden ? '–' : x);
  const title = substantive ? t.substantiveVote : t.proceduralVote;
  const flagOf = (id: string) => countries[id]?.flag ?? id;

  return (
    <div className="two-col-rev">
      {substantive && <SpeakerSpotlight countryId={rights[0] ?? null} playKey={spotKey} />}
      {/* Izquierda: tablero */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t.board}</h2>

        <div className="controls" style={{ marginTop: 0 }}>
          <button className="btn btn-gray" title={t.configureVote} onClick={() => setConfigOpen(true)}>⚙</button>
          <button className="btn btn-outline" title={t.resetVote} onClick={reset}>↻</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center', rowGap: 8 }}>
          <span style={{ fontSize: '1.4rem' }}>{show(forN)}</span>
          <span style={{ fontSize: '1.4rem' }}>{show(againstN)}</span>
          <span style={{ fontSize: '1.4rem' }}>{show(abstainN)}</span>
          <span style={{ fontSize: '1.4rem' }}>{needed}</span>
          <span>{t.inFavor}</span>
          <span>{t.against}</span>
          <span>{t.abstention}</span>
          <span>{t.majorityLabel}</span>
        </div>

        {/* Barra: verde desde la izquierda (a favor), roja desde la derecha (en contra) */}
        <div
          style={{
            position: 'relative',
            height: 46,
            margin: '20px 0 8px',
            border: '1px solid #ddd',
            borderRadius: 12,
            overflow: 'hidden',
            background: 'white',
          }}
        >
          {!hidden && (
            <>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: pct(forN), background: '#7bcf8e', transition: 'width 0.3s' }} />
              <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: pct(againstN), background: '#e8758a', transition: 'width 0.3s' }} />
            </>
          )}
          {n > 0 && (
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: pct(needed), width: 2, background: '#555' }} />
          )}
        </div>

        <div style={{ minHeight: 28, textAlign: 'center', fontWeight: 700, fontSize: '1.1rem' }}>
          {!hidden && passing && <span style={{ color: '#2e9e4f' }}>{t.passing}</span>}
          {!hidden && !passing && failing && <span style={{ color: '#d6334f' }}>{t.failing}</span>}
        </div>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '0.9rem' }} onClick={() => setHidden(!hidden)}>
            {hidden ? t.showResults : t.hideResults}
          </button>
        </div>
      </section>

      {/* Derecha: dos tarjetas, una para votar y otra para los derechos */}
      <div style={{ display: 'grid', gap: 24 }}>
        {/* Tarjeta 1: votar */}
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{title}</h2>

          <div
            className="card"
            style={{ boxShadow: 'none', border: '1px solid #ddd', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, alignItems: 'center' }}
          >
            {current ? (
              <>
                {/* Bandera y nombre */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'inline-block', borderRadius: '50%', boxShadow: '0 4px 14px rgba(0,0,0,0.25)', lineHeight: 0 }}>
                    <Flag code={current.flag} size={160} />
                  </div>
                  <div style={{ color: '#666', marginTop: 10 }}>{countryName(current.id)}</div>
                </div>

                {/* Botones */}
                <div style={{ display: 'grid', gap: 10 }}>
                  {secondRound && <strong style={{ textAlign: 'center' }}>{t.secondRound}</strong>}

                  {!substantive ? (
                    <>
                      <button className="btn btn-success" onClick={() => cast('for')}>{t.inFavor}</button>
                      <button className="btn btn-danger" onClick={() => cast('against')}>{t.against}</button>
                    </>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <SplitButton
                        label={t.inFavor}
                        rightsLabel={t.withRights}
                        bg="#3fb35e"
                        light="#c8e9d1"
                        onMain={() => cast('for')}
                        onRights={() => cast('for', true)}
                      />
                      <SplitButton
                        label={t.against}
                        rightsLabel={t.withRights}
                        bg="#e0556b"
                        light="#f7c4cc"
                        onMain={() => cast('against')}
                        onRights={() => cast('against', true)}
                      />
                      {canDefer && (
                        <>
                          <button className="btn" style={{ background: '#ffc40c', color: 'white' }} onClick={() => cast('abstain')}>
                            {t.abstention}
                          </button>
                          <button className="btn" style={{ background: '#9496a0', color: 'white' }} onClick={() => cast('pass')}>
                            {t.passTurn}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <strong style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                {n === 0 ? t.noPresent : t.voteFinished}
              </strong>
            )}
          </div>

          {/* Lista de todas las delegaciones */}
          <div style={{ maxHeight: '45vh', overflowY: 'auto', marginTop: 16 }}>
            {voters.map((v) => (
              <button
                key={v.id}
                className="list-item"
                style={{ background: current?.id === v.id ? '#eef8ff' : undefined }}
                onClick={() => setSelectedId(v.id)}
              >
                <Flag code={v.flag} />
                <span style={{ flex: 1 }}>{countryName(v.id)}</span>
                {votes[v.id] && <span>{icon[votes[v.id]]}</span>}
              </button>
            ))}
          </div>
        </section>

        {/* Tarjeta 2: oradores con derechos (solo en votaciones sustanciales) */}
        {substantive && (
          <section className="card">
            <h2 style={{ marginTop: 0 }}>{t.rightsSpeakers}</h2>

            <Timer timer={timer} size={3} />
            <TimerControls timer={controlsTimer} onSettings={() => setRightsSettingsOpen(true)} />

            <div className="row-between">
              <h3 style={{ margin: 0 }}>{t.currentSpeaker}</h3>
              <button className="btn btn-outline" onClick={handleNextRights} disabled={rights.length === 0}>
                {t.nextSpeaker}
              </button>
            </div>

            <div className="row" style={{ minHeight: 48 }}>
              {rights[0] ? (
                <>
                  <Flag code={flagOf(rights[0])} size={44} />
                  <strong style={{ fontSize: '1.2rem' }}>{countryName(rights[0])}</strong>
                </>
              ) : (
                <span style={{ color: '#999' }}>{t.noRightsSpeakers}</span>
              )}
            </div>

            {rights.length > 1 && <h3>{t.upcomingSpeakers}</h3>}
            <div style={{ maxHeight: '25vh', overflowY: 'auto' }}>
              {rights.slice(1).map((id, i) => (
                <div className="row" key={id}>
                  <span style={{ width: 24, color: '#888' }}>{i + 1}</span>
                  <Flag code={flagOf(id)} />
                  <span style={{ flex: 1 }}>{countryName(id)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {finished && !dismissed && (
        <Modal title={passing ? t.passed : t.failed} onClose={() => setDismissed(true)}>
          <ResultImage passed={passing} />
          <h2 style={{ textAlign: 'center', marginBottom: 0 }}>{passing ? t.congrats : t.sorry}</h2>
        </Modal>
      )}

      {rightsSettingsOpen && (
        <TimeSettingsModal
          title={t.timePerSpeaker}
          initialSeconds={rightsSeconds}
          onSave={(s) => {
            setRightsSeconds(s);
            timer.setDuration(s); // reinicia y deja en pausa
          }}
          onClose={() => setRightsSettingsOpen(false)}
        />
      )}
      {configModal}
    </div>
  );
}