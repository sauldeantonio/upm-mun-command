import { useState } from 'react';
import Modal from './Modal';
import { useT } from '../i18n';

type Props = {
  title: string;
  initialSeconds: number;
  onSave: (seconds: number) => void;
  onClose: () => void;
};
// Limita un texto numérico al rango 0-59 (si está vacío, lo deja vacío para poder borrar)
const clampSeconds = (value: string) => {
  if (value === '') return '';
  return String(Math.min(59, Math.max(0, parseInt(value) || 0)));
};

export default function TimeSettingsModal({ title, initialSeconds, onSave, onClose }: Props) {
  const { t } = useT();
  const [m, setM] = useState(String(Math.floor(initialSeconds / 60)));
  const [s, setS] = useState(String(initialSeconds % 60));

  const total = Math.max(1, (parseInt(m) || 0) * 60 + (parseInt(s) || 0));

  const save = () => {
    onSave(total);
    onClose();
  };

  const input = { width: 80, padding: 8, fontSize: '1.1rem', borderRadius: 8, border: '1px solid #bbb' };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={save}>
          {t.save}
        </button>
      }
    >
      <div style={{ display: 'flex', gap: 16 }}>
        <label>
          {t.minutes}
          <br />
          <input type="number" min={0} value={m} onChange={(e) => setM(e.target.value)} style={input} />
        </label>
        <label>
          {t.seconds}
          <br />
          <input type="number" min={0} max={59} value={s} onChange={(e) => setS(clampSeconds(e.target.value))} style={input} />
        </label>
      </div>
    </Modal>
  );
}