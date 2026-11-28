import Modal from './Modal';
import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Attendance, Committee } from '../types';

const options: Attendance[] = ['PV', 'P', 'A'];

export default function RollCallModal({ committee, onClose }: { committee: Committee; onClose: () => void }) {
  const { attendance, setAttendance } = useSession();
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
          <span>PV: {count('PV')} · P: {count('P')} · A: {count('A')}</span>
          <button
            onClick={onClose}
            style={{ padding: '10px 24px', background: committee.color, color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}
          >
            {t.done}
          </button>
        </div>
      }
    >

      {sorted.map((c) => (
        <div
          key={c.id}
          style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid #eee' }}
        >
          <img src={`https://flagcdn.com/w40/${c.flag}.png`} alt="" width={32} height={32} style={{ borderRadius: '50%', objectFit: 'cover' }} />
          <span style={{ flex: 1 }}>{countryName(c.id)}</span>
          {options.map((o) => {
            const selected = attendance[c.id] === o;
            return (
              <button
                key={o}
                title={label[o]}
                onClick={() => setAttendance(c.id, o)}
                style={{
                  width: 44,
                  padding: '6px 0',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: `1px solid ${committee.color}`,
                  background: selected ? committee.color : 'white',
                  color: selected ? 'white' : '#222',
                  fontWeight: 700,
                }}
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