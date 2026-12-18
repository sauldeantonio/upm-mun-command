import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Committee } from '../types';

function Badge({ value, fraction, title }: { value: number; fraction: number; title: string }) {
  return (
    <div
      title={title}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'white',
        color: '#222',
        border: '1px solid #878788',
        borderRadius: 999,
        padding: '4px 16px 4px 4px',
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          border: '1px solid #e0e0e4',
          boxSizing: 'border-box',
          background: `conic-gradient(var(--accent) ${fraction * 360}deg, white 0)`,
        }}
      />
      <strong>{value}</strong>
    </div>
  );
}

export default function QuorumBadges({ committee }: { committee: Committee }) {
  const attendance = useSession((s) => s.attendance);
  const { t } = useT();

  const n = committee.delegations.filter(
    (id) => attendance[id] === 'PV' || attendance[id] === 'P'
  ).length;

  if (n === 0) return null;

  const simple = Math.floor(n / 2) + 1;
  const qualified = Math.ceil((2 * n) / 3);

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Badge value={n} fraction={1} title={t.attendingLabel} />
      <Badge value={qualified} fraction={2 / 3} title={t.qualifiedLabel} />
      <Badge value={simple} fraction={1 / 2} title={t.simpleLabel} />
    </div>
  );
}