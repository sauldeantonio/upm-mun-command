import { useState } from 'react';
import Modal from './Modal';
import DelegationPicker from './DelegationPicker';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Committee, MotionKind } from '../types';

const kinds: MotionKind[] = ['mod', 'unmod', 'custom'];

const field = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: 8,
  marginTop: 4,
  fontSize: '1rem',
  borderRadius: 8,
  border: '1px solid #bbb',
} as const;
// Limita un texto numérico al rango 0-59 (si está vacío, lo deja vacío para poder borrar)
const clampSeconds = (value: string) => {
  if (value === '') return '';
  return String(Math.min(59, Math.max(0, parseInt(value) || 0)));
};

export default function AddMotionModal({
  committee,
  onClose,
}: {
  committee: Committee;
  onClose: () => void;
}) {
  const addMotion = useSession((s) => s.addMotion);
  const { t } = useT();

  const [kind, setKind] = useState<MotionKind>('mod');
  const [topic, setTopic] = useState('');
  const [minutes, setMinutes] = useState('10');
  const [seconds, setSeconds] = useState('0');
  const [speakerSec, setSpeakerSec] = useState('60');
  const [proposer, setProposer] = useState('');

  const tabLabel: Record<MotionKind, string> = {
    mod: t.tabMod,
    unmod: t.tabUnmod,
    custom: t.tabCustom,
  };

  const durationSec = (parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0);
  const speaker = parseInt(speakerSec) || 0;
  const needsTopic = kind !== 'unmod';

  const valid =
    proposer !== '' &&
    durationSec > 0 &&
    (!needsTopic || topic.trim() !== '') &&
    (kind !== 'mod' || speaker > 0);

  const submit = () => {
    addMotion({
      kind,
      proposer,
      durationSec,
      topic: needsTopic ? topic.trim() : undefined,
      speakerSec: kind === 'mod' ? speaker : undefined,
    });
    onClose();
  };

  return (
    <Modal
      title={t.addMotion}
      onClose={onClose}
      footer={
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={!valid} onClick={submit}>
          {t.add}
        </button>
      }
    >
      <div className="tabs">
        {kinds.map((k) => (
          <button key={k} className={`tab ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>
            {tabLabel[k]}
          </button>
        ))}
      </div>

      {needsTopic && (
        <label style={{ display: 'block', marginBottom: 14 }}>
          {t.topicLabel}
          <input style={field} value={topic} onChange={(e) => setTopic(e.target.value)} />
        </label>
      )}

      <div style={{ marginBottom: 14 }}>
        {t.duration}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>
            <span style={{ color: '#666', fontSize: '0.9rem' }}>{t.minutes}</span>
            <input
              style={field}
              type="number"
              min={0}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <label>
            <span style={{ color: '#666', fontSize: '0.9rem' }}>{t.seconds}</span>
            <input
              style={field}
              type="number"
              min={0}
              max={59}
              value={seconds}
              onChange={(e) => setSeconds(clampSeconds(e.target.value))}
            />
          </label>
        </div>
      </div>

      {kind === 'mod' && (
        <label style={{ display: 'block', marginBottom: 14 }}>
          {t.speakerTimeSec}
          <input
            style={field}
            type="number"
            min={1}
            value={speakerSec}
            onChange={(e) => setSpeakerSec(e.target.value)}
          />
        </label>
      )}

      <div>
        <div style={{ marginBottom: 4 }}>{t.proposedBy}</div>
        <DelegationPicker committee={committee} value={proposer} onChange={setProposer} />
      </div>
    </Modal>
  );
}