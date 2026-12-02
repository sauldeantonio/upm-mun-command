import Modal from './Modal';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Committee } from '../types';

export default function AgendaModal({
  committee,
  onClose,
}: {
  committee: Committee;
  onClose: () => void;
}) {
  const { topic, setTopic } = useSession();
  const { t } = useT();

  return (
    <Modal title={t.selectTopic} onClose={onClose}>
      <div style={{ display: 'grid', gap: 12 }}>
        {committee.topics.map((tp) => (
          <button
            key={tp}
            className={`btn ${topic === tp ? 'btn-primary' : 'btn-outline'}`}
            style={{ textAlign: 'left', padding: 16 }}
            onClick={() => {
              setTopic(tp);
              onClose();
            }}
          >
            {tp}
          </button>
        ))}
      </div>
    </Modal>
  );
}