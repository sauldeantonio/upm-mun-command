import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { VIEWS } from '../types';
import type { Committee, View } from '../types';
import QuorumBadges from '../components/QuorumBadges';
import NavTab from '../components/NavTab';
import AgendaModal from '../components/AgendaModal';
import RollCallModal from '../components/RollCallModal';
import SpeakersPage from './SpeakersPage';
import MotionsPage from './MotionsPage';
import ModPage from './ModPage';
import UnmodPage from './UnmodPage';
import SinglePage from './SinglePage';
import VotePage from './VotePage';

export default function CommitteeScreen({ committee, view }: { committee: Committee; view: View }) {
  const { leaveCommittee, topic } = useSession();
  const { t } = useT();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<'agenda' | 'rollcall' | null>(null);

  useEffect(() => {
    document.title = `${committee.short} · UPM MUN`;
  }, [committee.short]);

  const openModal = (m: 'agenda' | 'rollcall') => {
    setModal(m);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    if (!window.confirm(t.logoutConfirm)) return;
    leaveCommittee();
    navigate('/', { replace: true });
  };

  // Cada pantalla se queda montada y solo se oculta, así conserva su temporizador
  const show = (id: View): CSSProperties => ({ display: view === id ? 'block' : 'none' });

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

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <QuorumBadges committee={committee} />
            <button className="btn btn-header" onClick={handleLogout}>{t.logout}</button>
          </div>
        </div>

        <div className={`header-panel ${menuOpen ? 'open' : ''}`}>
          <div className="header-actions">
            <button className="btn btn-header sign" onClick={() => openModal('agenda')}>{t.setAgenda}</button>
            <button className="btn btn-header sign" onClick={() => openModal('rollcall')}>{t.rollCall}</button>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: 24, paddingBottom: 80, background: '#f4f5f7' }}>
        <div style={show('speakers')}><SpeakersPage committee={committee} /></div>
        <div style={show('motions')}><MotionsPage committee={committee} /></div>
        <div style={show('mod')}><ModPage committee={committee} /></div>
        <div style={show('unmod')}><UnmodPage /></div>
        <div style={show('single')}><SinglePage committee={committee} /></div>
        <div style={show('vote')}><VotePage committee={committee} active={view === 'vote'} /></div>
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
        {VIEWS.map((id) => (
          <NavTab
            key={id}
            label={t[id]}
            active={view === id}
            onClick={() => navigate(`/c/${committee.id}/${id}`)}
          />
        ))}
      </nav>

      {modal === 'agenda' && <AgendaModal committee={committee} onClose={() => setModal(null)} />}
      {modal === 'rollcall' && <RollCallModal committee={committee} onClose={() => setModal(null)} />}
    </div>
  );
}