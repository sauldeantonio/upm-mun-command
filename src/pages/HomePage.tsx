import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { committees } from '../data/committees';
import { authenticate } from '../lib/auth';
import { useSession } from '../store/useSession';
import Modal from '../components/Modal';

const LOGO = '/favicon.svg';
const PHOTO_EXT = 'png'; // fotos en public/committees/<id>.<ext>

const TOPICS_LABEL = { es: 'Temas', en: 'Topics' };

export default function HomePage() {
  const navigate = useNavigate();
  const { committeeId, selectCommittee, leaveCommittee } = useSession();
  const current = committees.find((c) => c.id === committeeId);
  

  const [active, setActive] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    document.title = 'UPMMUN2027';
  }, []);

  const closeLogin = () => {
    setLoginOpen(false);
    setError(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = authenticate(user, pass);
    if (!c) {
      setError(true);
      return;
    }
    // Si es otro comité distinto al de la sesión guardada, empieza de cero
    if (committeeId !== c.id) selectCommittee(c.id);
    // replace: atrás no devuelve a la página de acceso
    navigate(`/c/${c.id}/speakers`, { replace: true });
  };

  const logout = () => {
    if (window.confirm('¿Cerrar sesión? Se borrarán los datos de la sesión actual.')) leaveCommittee();
  };

  return (
    <div className="home">
      {/* Tercio superior */}
      <header className="home-header">
        <div className="home-brand">
          <img
            className="home-logo"
            src={LOGO}
            alt="UPMMUN"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <h1 className="home-heading">
            UPMMUN2027: <em>Commanding from the chair</em>
          </h1>
        </div>

        <button className="home-btn home-login" onClick={() => setLoginOpen(true)}>
          {current ? `Sesión: ${current.short}` : 'Login'}
        </button>
      </header>

      {/* Dos tercios inferiores: comités */}
      <section className="cm-row" style={{ '--n': committees.length } as CSSProperties}>
        {committees.map((c) => (
          <article
            key={c.id}
            className={`cm-panel ${active === c.id ? 'active' : ''}`}
            style={{ '--cm': c.color } as CSSProperties}
            tabIndex={0}
            onMouseEnter={() => setActive(c.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(c.id)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(c.id)}
          >
            <div
              className="cm-photo"
              style={{ backgroundImage: `url(/committees/${c.id}.${PHOTO_EXT})` }}
            />
            <div className="cm-tint" />
            <div className="cm-shade" />

            <div className="cm-info">
              <span className="cm-short">{c.short}</span>
              <h2 className="cm-name">{c.name.replace(/\.$/, '')}</h2>
              <p className="cm-label">{TOPICS_LABEL[c.lang]}</p>
              <ol className="cm-topics">
                {c.topics.map((tp) => (
                  <li key={tp}>{tp}</li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </section>

      {/* Ventana de acceso */}
      {loginOpen && (
        <Modal title="Acceso de presidencia" onClose={closeLogin}>
          {current ? (
            <div>
              <p className="home-note">
                Sesión iniciada en <strong>{current.short}</strong>.
              </p>
              <button className="home-btn" onClick={() => navigate(`/c/${current.id}/speakers`)}>
                Continuar al comité
              </button>
              <button className="home-btn home-btn-ghost" onClick={logout}>
                Cerrar sesión
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label className="home-field">
                <span>Usuario</span>
                <input
                  value={user}
                  onChange={(e) => {
                    setUser(e.target.value);
                    setError(false);
                  }}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                />
              </label>
              <label className="home-field">
                <span>Contraseña</span>
                <input
                  type="password"
                  value={pass}
                  onChange={(e) => {
                    setPass(e.target.value);
                    setError(false);
                  }}
                  autoComplete="current-password"
                />
              </label>
              {error && (
                <p className="home-error" role="alert">
                  Usuario o contraseña incorrectos.
                </p>
              )}
              <button className="home-btn" type="submit" disabled={!user || !pass}>
                Acceder
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}