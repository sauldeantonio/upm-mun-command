import { useState } from 'react';
import Modal from './Modal';
import { useT } from '../i18n';

type Values = { topic: string; totalSeconds: number; speakerSeconds: number };

type Props = {
  initial: Values;
  onSave: (values: Values) => void;
  onClose: () => void;
};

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

// Limita un texto numérico al rango 0-59 (vacío se deja vacío para poder borrar)
const clampSeconds = (value: string) => {
  if (value === '') return '';
  return String(Math.min(59, Math.max(0, parseInt(value) || 0)));
};

// Par minutos/segundos reutilizable
function MinSec({
  label,
  m,
  s,
  setM,
  setS,
}: {
  label: string;
  m: string;
  s: string;
  setM: (v: string) => void;
  setS: (v: string) => void;
}) {
  const { t } = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      {label}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label>
          <span style={{ color: '#666', fontSize: '0.9rem' }}>{t.minutes}</span>
          <input style={field} type="number" min={0} value={m} onChange={(e) => setM(e.target.value)} />
        </label>
        <label>
          <span style={{ color: '#666', fontSize: '0.9rem' }}>{t.seconds}</span>
          <input
            style={field}
            type="number"
            min={0}
            max={59}
            value={s}
            onChange={(e) => setS(clampSeconds(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}

export default function ModSettingsModal({ initial, onSave, onClose }: Props) {
  const { t } = useT();

  const [topic, setTopic] = useState(initial.topic);
  const [totalM, setTotalM] = useState(String(Math.floor(initial.totalSeconds / 60)));
  const [totalS, setTotalS] = useState(String(initial.totalSeconds % 60));
  const [spkM, setSpkM] = useState(String(Math.floor(initial.speakerSeconds / 60)));
  const [spkS, setSpkS] = useState(String(initial.speakerSeconds % 60));

  const totalSeconds = (parseInt(totalM) || 0) * 60 + (parseInt(totalS) || 0);
  const speakerSeconds = (parseInt(spkM) || 0) * 60 + (parseInt(spkS) || 0);
  const valid = totalSeconds > 0 && speakerSeconds > 0;

  const save = () => {
    onSave({ topic: topic.trim(), totalSeconds, speakerSeconds });
    onClose();
  };

  return (
    <Modal
      title={t.settings}
      onClose={onClose}
      footer={
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={!valid} onClick={save}>
          {t.save}
        </button>
      }
    >
      <label style={{ display: 'block', marginBottom: 14 }}>
        {t.topicLabel}
        <input style={field} value={topic} onChange={(e) => setTopic(e.target.value)} />
      </label>

      <MinSec label={t.duration} m={totalM} s={totalS} setM={setTotalM} setS={setTotalS} />
      <MinSec label={t.timePerSpeaker} m={spkM} s={spkS} setM={setSpkM} setS={setSpkS} />
    </Modal>
  );
}