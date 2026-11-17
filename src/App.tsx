import { committees } from './data/committees';
import { useSession } from './store/useSession';
import { useT } from './i18n';
import type { View } from './types';

const tabIds: View[] = ['speakers', 'motions', 'mod', 'unmod', 'single', 'vote'];

function CommitteeMenu() {
  const selectCommittee = useSession((s) => s.selectCommittee);
  const { t } = useT();

  return (
    <div style={{ padding: 40, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>{t.chooseCommittee}</h1>
      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(3, 1fr)',
        }}
      >
        {committees.map((c) => (
          <button
            key={c.id}
            onClick={() => selectCommittee(c.id)}
            style={{
              padding: '40px 24px',
              background: c.color,
              color: 'white',
              border: 'none',
              borderRadius: 12,
              fontSize: '1.6rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {c.short}
          </button>
        ))}
      </div>
    </div>
  );
}

function CommitteeScreen({ committeeId }: { committeeId: string }) {
  const committee = committees.find((c) => c.id === committeeId);
  const { view, setView, leaveCommittee, topic } = useSession();
  const { t } = useT();

  if (!committee) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          padding: 16,
          background: committee.color,
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <strong>{committee.name}</strong>
        <span>{topic ?? t.noAgenda}</span>
        <button onClick={leaveCommittee}>{t.changeCommittee}</button>
      </header>

      <main style={{ flex: 1, padding: 24 }}>
        <h2>{t[view]}</h2>
        <p>{committee.delegations.length} delegations</p>
      </main>

      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: 12,
          borderTop: '1px solid #ddd',
        }}
      >
        {tabIds.map((id) => (
          <button
            key={id}
            onClick={() => setView(id)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: view === id ? committee.color : '#555',
              fontWeight: view === id ? 700 : 400,
            }}
          >
            {t[id]}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  const committeeId = useSession((s) => s.committeeId);
  return committeeId ? <CommitteeScreen committeeId={committeeId} /> : <CommitteeMenu />;
}
