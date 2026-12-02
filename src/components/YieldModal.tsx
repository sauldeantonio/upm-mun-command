import Modal from './Modal';
import Flag from './Flag';
import { getPresent } from '../hooks/getPresent';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Committee } from '../types';

export default function YieldModal({ committee, onClose }: { committee: Committee; onClose: () => void }) {
  const present = getPresent(committee);
  const { currentSpeaker, yieldTo } = useSession();
  const { t, countryName } = useT();

  return (
    <Modal title={t.yieldTo} onClose={onClose}>
      {present
        .filter((c) => c.id !== currentSpeaker)
        .map((c) => (
          <button
            key={c.id}
            className="list-item"
            onClick={() => {
              yieldTo(c.id);
              onClose();
            }}
          >
            <Flag code={c.flag} />
            {countryName(c.id)}
          </button>
        ))}
    </Modal>
  );
}