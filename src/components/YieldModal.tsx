import Modal from './Modal';
import Flag from './Flag';
import { getPresent } from '../hooks/getPresent';
import { useT } from '../i18n';
import type { Committee } from '../types';

type Props = {
  committee: Committee;
  current: string | null;          // orador actual (no se le puede ceder a sí mismo)
  onPick: (countryId: string) => void;
  onClose: () => void;
};

export default function YieldModal({ committee, current, onPick, onClose }: Props) {
  const present = getPresent(committee);
  const { t, countryName } = useT();

  return (
    <Modal title={t.yieldTo} onClose={onClose}>
      {present
        .filter((c) => c.id !== current)
        .map((c) => (
          <button
            key={c.id}
            className="list-item"
            onClick={() => {
              onPick(c.id);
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