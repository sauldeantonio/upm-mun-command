import { useState } from 'react';
import type { CSSProperties } from 'react';
import { committees } from './data/committees';
import { useSession } from './store/useSession';
import { useT } from './i18n';
import AgendaModal from './components/AgendaModal';
import RollCallModal from './components/RollCallModal';
import type { View } from './types';
import QuorumBadges from './components/QuorumBadges';
import SpeakersPage from './pages/SpeakersPage';
import MotionsPage from './pages/MotionsPage';
import ModPage from './pages/ModPage';
import UnmodPage from './pages/UnmodPage';
import SinglePage from './pages/SinglePage';
import VotePage from './pages/VotePage';


const tabIds: View[] = ['speakers', 'motions', 'mod', 'unmod', 'single', 'vote'];

function CommitteeMenu() {
  const selectCommittee = useSession((s) => s.selectCommittee);
  const { t } = useT();

  return (
    <div style={{ padding: 40, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>{t.chooseCommittee}</h1>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(3, 1fr)' }}>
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

  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<'agenda' | 'rollcall' | null>(null);

  if (!committee) return null;

  const openModal = (m: 'agenda' | 'rollcall') => {
    setModal(m);
    setMenuOpen(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        '--accent': committee.color,
      } as CSSProperties}
    >
      <header style={{ background: committee.color, color: 'white', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{committee.name}</strong>
        <button className="btn btn-text" onClick={() => setMenuOpen(!menuOpen)}>
          {topic ?? t.noAgenda} {menuOpen ? '▲' : '▼'}
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <button className="btn btn-light" onClick={leaveCommittee}>
            {t.changeCommittee}
          </button>
          <QuorumBadges committee={committee} />
        </div>
      </div>

        {menuOpen && (
          <div style={{ padding: '0 16px 16px', display: 'flex', gap: 12 }}>
            <button className="btn btn-light" onClick={() => openModal('agenda')}>
              {t.setAgenda}
            </button>
            <button className="btn btn-light" onClick={() => openModal('rollcall')}>
              {t.rollCall}
            </button>
          </div>
        )}
      </header>

      <main style={{ flex: 1, padding: 24, paddingBottom: 80, background: '#f4f5f7' }}>
        <div style={{ display: view === 'speakers' ? 'block' : 'none' }}>
          <SpeakersPage committee={committee} />
        </div>
        <div style={{ display: view === 'motions' ? 'block' : 'none' }}>
          <MotionsPage committee={committee} />
        </div>
        <div style={{ display: view === 'mod' ? 'block' : 'none' }}>
          <ModPage committee={committee} />
        </div>
        <div style={{ display: view === 'unmod' ? 'block' : 'none' }}>
          <UnmodPage />
        </div>    
        <div style={{ display: view === 'single' ? 'block' : 'none' }}>
          <SinglePage committee={committee} />
        </div> 
        <div style={{ display: view === 'vote' ? 'block' : 'none' }}>
          <VotePage committee={committee} active={view === 'vote'}/>
        </div>
      </main>
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          justifyContent: 'space-around',
          padding: 12,
          background: 'white',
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

      {modal === 'agenda' && <AgendaModal committee={committee} onClose={() => setModal(null)} />}
      {modal === 'rollcall' && <RollCallModal committee={committee} onClose={() => setModal(null)} />}
    </div>
  );
}

export default function App() {
  const committeeId = useSession((s) => s.committeeId);
  return committeeId ? <CommitteeScreen committeeId={committeeId} /> : <CommitteeMenu />;
}