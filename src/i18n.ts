import { committees } from './data/committees';
import { countries } from './data/countries';
import { useSession } from './store/useSession.ts';
import type { Lang } from './types';

const es = {
  // Navegación
  chooseCommittee: 'Selecciona tu comité',
  changeCommittee: 'Cambiar comité',
  noAgenda: 'Sin agenda establecida',
  selectTopic: 'Selecciona el tema',
  speakers: 'Lista de oradores',
  motions: 'Mociones',
  mod: 'Mod',
  unmod: 'Unmod',
  single: 'Único orador',
  vote: 'Votar',

  // Temporizador
  start: 'Iniciar',
  pause: 'Pausar',
  reset: 'Reiniciar',

  // Agenda y pasar lista
  setAgenda: 'Establecer agenda',
  rollCall: 'Pasar lista',
  done: 'Listo',
  presentAndVoting: 'Presente y votante',
  present: 'Presente',
  absent: 'Ausente',
  attendingLabel: 'Delegaciones presentes',
  qualifiedLabel: 'Mayoría cualificada (2/3)',
  simpleLabel: 'Mayoría simple',
};

// Tipar "en" con typeof es obliga a que tenga EXACTAMENTE las mismas claves
const en: typeof es = {
  chooseCommittee: 'Select your committee',
  changeCommittee: 'Change committee',
  noAgenda: 'No agenda set',
  selectTopic: 'Select topic',
  speakers: 'Speakers list',
  motions: 'Motions',
  mod: 'Mod',
  unmod: 'Unmod',
  single: 'Single speaker',
  vote: 'Vote',

  start: 'Start',
  pause: 'Pause',
  reset: 'Reset',

  setAgenda: 'Set agenda',
  rollCall: 'Roll call',
  done: 'Done',
  presentAndVoting: 'Present and voting',
  present: 'Present',
  absent: 'Absent',

  attendingLabel: 'Delegations present',
  qualifiedLabel: 'Qualified majority (2/3)',
  simpleLabel: 'Simple majority',
};

export const ui: Record<Lang, typeof es> = { es, en };

// Hook: devuelve textos, idioma y helper de países del comité activo
export function useT() {
  const committeeId = useSession((s) => s.committeeId);
  const committee = committees.find((c) => c.id === committeeId);
  const lang: Lang = committee?.lang ?? 'es';

  // Primero busca un nombre específico del comité; si no hay, usa el del catálogo
  const countryName = (id: string) =>
    committee?.names?.[id]?.[lang] ?? countries[id]?.name[lang] ?? id;

  return { t: ui[lang], lang, countryName };
}