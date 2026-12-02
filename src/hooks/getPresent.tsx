import { countries } from '../data/countries';
import { useSession } from '../store/useSession';
import { useT } from '../i18n';
import type { Committee } from '../types';

export function getPresent(committee: Committee) {
  const attendance = useSession((s) => s.attendance);
  const { lang } = useT();

  return committee.delegations
    .map((id) => countries[id])
    .filter(Boolean)
    .filter((c) => attendance[c.id] === 'PV' || attendance[c.id] === 'P')
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
}