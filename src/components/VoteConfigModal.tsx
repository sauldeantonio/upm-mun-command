import { useState } from 'react';
import Modal from './Modal';
import { useT } from '../i18n';
import type { MajorityKind, VoteConfig, VoteType } from '../types';

function Group<T extends string>({
  title,
  name,
  value,
  options,
  onChange,
}: {
  title: string;
  name: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ margin: '0 0 4px' }}>{title}</h3>
      {options.map((o) => (
        <label key={o.id} className="radio">
          <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
          {o.label}
        </label>
      ))}
    </div>
  );
}

type Props = {
  initial: VoteConfig;
  onSave: (config: VoteConfig) => void;
  onClose: () => void;
};

export default function VoteConfigModal({ initial, onSave, onClose }: Props) {
  const { t } = useT();
  const [type, setType] = useState<VoteType>(initial.type);
  const [majority, setMajority] = useState<MajorityKind>(initial.majority);

  return (
    <Modal
      title={t.configureVote}
      onClose={onClose}
      footer={
        <button
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => {
            onSave({ type, majority });
            onClose();
          }}
        >
          {t.submit}
        </button>
      }
    >
      <Group
        title={t.voteTypeLabel}
        name="vote-type"
        value={type}
        onChange={setType}
        options={[
          { id: 'procedural', label: t.procedural },
          { id: 'substantive', label: t.substantive },
        ]}
      />
      <Group
        title={t.requiredMajority}
        name="vote-majority"
        value={majority}
        onChange={setMajority}
        options={[
          { id: 'simple', label: t.simpleMajority },
          { id: 'qualified', label: t.qualifiedMajority },
        ]}
      />
    </Modal>
  );
}