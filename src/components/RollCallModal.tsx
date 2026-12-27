import Modal from './Modal';
import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Attendance, Committee } from '../types';

const options: Attendance[] = ['PV', 'P', 'A'];

export default function RollCallModal({
  committee,
  onClose,
}: {
  committee: Committee;
  onClose: () => void;
}) {
  const { attendance, setAttendance, setAllAttendance, stats } = useSession();
  const { t, lang, countryName } = useT();

  const label: Record<Attendance, string> = {
    PV: t.presentAndVoting,
    P: t.present,
    A: t.absent,
  };

  // Orden alfabético según el idioma del comité
  const sorted = committee.delegations
    .map((id) => countries[id])
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));

  const count = (v: Attendance) => sorted.filter((c) => attendance[c.id] === v).length;

  return (
    <Modal
      title={t.rollCall}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <span>
            PV: {count('PV')} · P: {count('P')} · A: {count('A')}
          </span>
          <button className="btn btn-primary" onClick={onClose}>
            {t.done}
          </button>
        </div>
      }
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          className="btn btn-outline"
          style={{ flex: 1 }}
          onClick={() => setAllAttendance(sorted.map((c) => c.id), 'P')}
        >
          {t.markAllPresent}
        </button>
        <button
          className="btn btn-outline"
          style={{ flex: 1 }}
          onClick={() => setAllAttendance(sorted.map((c) => c.id), 'A')}
        >
          {t.markAllAbsent}
        </button>
      </div>
      {sorted.map((c) => (
        <div
          key={c.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 0',
            borderBottom: '1px solid #eee',
          }}
        >
          <img
            src={`https://flagcdn.com/w40/${c.flag}.png`}
            alt=""
            width={32}
            height={32}
            style={{ borderRadius: '50%', objectFit: 'cover' }}
          />
          <span style={{ flex: 1 }}>{countryName(c.id)}</span>
          {(stats[c.id]?.speeches || stats[c.id]?.motions) ? (
              <span
                style={{ color: '#777', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
                title={`${t.speechesCount}: ${stats[c.id]?.speeches ?? 0} · ${t.motionsCount}: ${stats[c.id]?.motions ?? 0}`}
              >
                🎤 {stats[c.id]?.speeches ?? 0} · 📄 {stats[c.id]?.motions ?? 0}
              </span>
            ) : null}
          {options.map((o) => {
            const selected = attendance[c.id] === o;
            return (
              <button
                key={o}
                title={label[o]}
                onClick={() => setAttendance(c.id, o)}
                className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-outline'}`}
              >
                {o}
              </button>
            );
          })}
        </div>
      ))}
    </Modal>
  );
}