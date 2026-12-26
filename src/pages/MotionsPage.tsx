import { useState } from 'react';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import { sortMotions } from '../lib/motions';
import MotionInfo from '../components/MotionInfo';
import AddMotionModal from '../components/AddMotionModal';
import type { Committee } from '../types';
import MotionAnnounce from '../components/MotionAnnounce';
import { useNavigate } from 'react-router-dom';

export default function MotionsPage({ committee }: { committee: Committee }) {
  const { motions, activeMotion, removeMotion, approveMotion, clearMotions } = useSession();
  const { t } = useT();
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  // La primera es la más disruptiva; el resto, las que vienen después
  const [top, ...rest] = sortMotions(motions);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <MotionAnnounce motions={motions} />
      {activeMotion && (
        <section className="card" style={{ borderLeft: '6px solid var(--accent)' }}>
          <h3 style={{ marginTop: 0 }}>{t.activeMotion}</h3>
          <MotionInfo motion={activeMotion} />
        </section>
      )}

      <div className="two-col-eq">
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t.mostDisruptive}</h2>
          {top ? (
            <>
              <MotionInfo motion={top} />
              <div className="controls">
                <button className="btn btn-danger" onClick={() => removeMotion(top.id)}>
                  {t.reject}
                </button>
                <button
                  className="btn btn-success"
                  onClick={() => {
                    approveMotion(top.id);
                    navigate(`/c/${committee.id}/${top.kind === 'mod' ? 'mod' : 'unmod'}`);
                  }}
                >
                  {t.approve}
                </button>
              </div>
            </>
          ) : (
            <p style={{ color: '#888' }}>{t.noMotions}</p>
          )}
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>{t.moreMotions}</h2>
          <div style={{ minHeight: 120, maxHeight: '40vh', overflowY: 'auto' }}>
            {rest.map((m) => (
              <div className="row" key={m.id}>
                <div style={{ flex: 1 }}>
                  <MotionInfo motion={m} />
                </div>
                <button className="btn btn-dark btn-icon" title={t.remove} onClick={() => removeMotion(m.id)}>
                  ✕
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
            <button className="btn btn-outline" disabled={motions.length === 0} onClick={clearMotions}>
              {t.clearMotions}
            </button>
            <button className="btn btn-primary" onClick={() => setAdding(true)}>
              {t.addMotion}
            </button>
          </div>
        </section>
      </div>

      {adding && <AddMotionModal committee={committee} onClose={() => setAdding(false)} />}
    </div>
  );
}