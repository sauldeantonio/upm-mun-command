import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { committees } from './data/committees';
import { useSession } from './store/useSession';
import { VIEWS } from './types';
import type { View } from './types';
import HomePage from './pages/HomePage';
import CommitteeScreen from './pages/CommitteeScreen';

// Protege la ruta: solo entra quien ha iniciado sesión en ESE comité
function CommitteeGate() {
  const { committeeId, view } = useParams();
  const sessionId = useSession((s) => s.committeeId);
  const committee = committees.find((c) => c.id === committeeId);

  if (!committee || sessionId !== committee.id) return <Navigate to="/" replace />;
  if (!VIEWS.includes(view as View)) return <Navigate to={`/c/${committee.id}/speakers`} replace />;

  return <CommitteeScreen committee={committee} view={view as View} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/c/:committeeId" element={<Navigate to="speakers" replace />} />
      <Route path="/c/:committeeId/:view" element={<CommitteeGate />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}