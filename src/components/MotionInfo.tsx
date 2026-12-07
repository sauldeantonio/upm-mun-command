import Flag from './Flag';
import { countries } from '../data/countries';
import { useT } from '../i18n';
import { fmtDuration } from '../lib/motions';
import type { Motion } from '../types';

export default function MotionInfo({ motion }: { motion: Motion }) {
  const { t, countryName } = useT();

  const label = {
    mod: t.modCaucus,
    unmod: t.unmodCaucus,
    custom: t.customMotion,
  }[motion.kind];

  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <strong style={{ fontSize: '1.15rem' }}>{label}</strong>
      {motion.topic && <span>{motion.topic}</span>}
      <span>
        {fmtDuration(motion.durationSec)}
        {motion.speakerSec ? ` · ${fmtDuration(motion.speakerSec)} ${t.perSpeaker}` : ''}
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#555' }}>
        <Flag code={countries[motion.proposer]?.flag ?? motion.proposer} size={24} />
        {countryName(motion.proposer)}
      </span>
    </div>
  );
}