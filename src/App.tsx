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
import NavTab from './components/NavTab';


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
      <div className={`header-backdrop ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)} />
      <header
        style={{
          background: '#FAFAFA',
          color: '#222',
          borderBottom: `3px solid ${committee.color}`,
          position: 'sticky',
          top: 0,
          zIndex: 50,
          '--accent': committee.color,
        } as CSSProperties}
      >
        <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          {/* Izquierda: nombre arriba; tema y flecha abajo (a la altura de las cifras) */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
            <strong className="display" style={{ fontSize: '1.4rem' }}>{committee.name}</strong>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#555' }}>{topic ?? t.noAgenda}</span>
              <button
                className="btn btn-header-text"
                style={{ padding: '2px 8px' }}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
              >
                <span style={{ display: 'inline-block', transition: 'transform 0.3s', transform: menuOpen ? 'rotate(180deg)' : 'none' }}>
                  ▼
                </span>
              </button>
            </div>
          </div>

          {/* Derecha: cambiar comité y círculos de quórum */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <QuorumBadges committee={committee} />
            <button className="btn btn-header" onClick={leaveCommittee}>{t.changeCommittee}</button>
          </div>
        </div>

        {/* Panel: se expande y los botones se levantan */}
        <div className={`header-panel ${menuOpen ? 'open' : ''}`}>
          <div className="header-actions">
            <button className="btn btn-header sign" onClick={() => openModal('agenda')}>{t.setAgenda}</button>
            <button className="btn btn-header sign" onClick={() => openModal('rollcall')}>{t.rollCall}</button>
          </div>
        </div>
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
        padding: 8,
        background: 'white',
        borderTop: '1px solid #ddd',
      }}
    >
      {tabIds.map((id) => (
        <NavTab key={id} label={t[id]} active={view === id} onClick={() => setView(id)} />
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