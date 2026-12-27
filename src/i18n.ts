import { committees } from './data/committees';
import { countries } from './data/countries';
import { useSession } from './store/useSession.ts';
import type { Lang } from './types';

const es = {
  //Login
  logout: 'Cerrar sesión',
  logoutConfirm: '¿Cerrar sesión? Se conservarán el tema, el pasar lista y las estadísticas; se borrarán las listas de oradores, mociones y votaciones.',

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
  start: 'Reproducir',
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
  markAllPresent: 'Todos presentes',
  markAllAbsent: 'Todos ausentes',

  //Lista de oradores
  currentSpeaker: 'Orador actual',
  nextSpeaker: 'Siguiente orador',
  upcomingSpeakers: 'Próximos oradores',
  addSpeakers: 'Agregar oradores',
  addSpeaker: 'Añadir orador',
  search: 'Buscar',
  yieldTime: 'Ceder tiempo',
  yieldTo: 'Ceder el tiempo a',
  settings: 'Ajustes',
  timePerSpeaker: 'Tiempo por orador',
  minutes: 'Minutos',
  seconds: 'Segundos',
  save: 'Guardar',
  remove: 'Quitar',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  noPresent: 'No hay delegaciones presentes. Haz roll call.',
  dragToReorder: 'Mantén pulsado y arrastra para reordenar',
  
  //motion
  mostDisruptive: 'Moción más disruptiva',
  moreMotions: 'Más mociones',
  approve: 'Aprobada',
  reject: 'Rechazada',
  clearMotions: 'Borrar mociones',
  addMotion: 'Añadir moción',
  motionType: 'Tipo de moción',
  modCaucus: 'Caucus moderado',
  unmodCaucus: 'Caucus no moderado',
  customMotion: 'Moción personalizada',
  topicLabel: 'Tema',
  durationMin: 'Duración (minutos)',
  speakerTimeSec: 'Tiempo por orador (segundos)',
  proposedBy: 'Propuesta por',
  selectDelegation: 'Selecciona delegación',
  noMotions: 'No hay mociones',
  add: 'Añadir',
  activeMotion: 'Ultima moción aprobada',
  perSpeaker: 'por orador',
  tabMod: 'Mod',
  tabUnmod: 'Unmod',
  tabCustom: 'Personalizar',
  duration: 'Duración',
  clickToContinue: 'Haz clic para continuar',

  //Moderado
  extendTime:'Extender tiempo',

  //Votos
  voteTypeLabel: 'Tipo de votación',
  procedural: 'Procedimental',
  substantive: 'Sustancial',
  requiredMajority: 'Requiere mayoría',
  simpleMajority: 'Mayoría simple',
  qualifiedMajority: 'Mayoría cualificada',
  configureVote: 'Configurar votación',
  resetVote: 'Reiniciar votación',
  submit: 'Enviar',
  board: 'Tablero',
  inFavor: 'A favor',
  against: 'En contra',
  abstention: 'Abstención',
  majorityLabel: 'Mayoría',
  proceduralVote: 'Voto de procedimiento',
  substantiveVote: 'Voto sustancial',
  passing: 'Votación satisfactoria',
  failing: 'No pasa',
  hideResults: 'Ocultar resultados',
  showResults: 'Mostrar resultados',
  passed: 'Aprobado',
  failed: 'No pasa',
  congrats: '¡Felicidades!',
  sorry: '¡Lo sentimos!',
  noVote: 'No hay ninguna votación en curso',
  voteFinished: 'Votación finalizada',
  passTurn: 'Pasar',
  secondRound: 'Segunda ronda: delegaciones que pasaron',
  withRights: 'Con derechos',
  rightsSpeakers: 'Oradores con derechos',
  noRightsSpeakers: 'Nadie ha pedido derechos',

  //persistencia
  speechesCount: 'Intervenciones',
  motionsCount: 'Mociones propuestas',
  };

// Tipar "en" con typeof es obliga a que tenga EXACTAMENTE las mismas claves
const en: typeof es = {
  logout: 'Log out',
  logoutConfirm: 'Log out? The topic, roll call and statistics will be kept; speaker lists, motions and votes will be cleared.',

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

  start: 'Play',
  pause: 'Pause',
  reset: 'Reset',

  setAgenda: 'Set agenda',
  rollCall: 'Roll call',
  done: 'Done',
  presentAndVoting: 'Present and voting',
  present: 'Present',
  absent: 'Absent',
  markAllPresent: 'All present',
  markAllAbsent: 'All absent',

  attendingLabel: 'Delegations present',
  qualifiedLabel: 'Qualified majority (2/3)',
  simpleLabel: 'Simple majority',

  currentSpeaker: 'Current speaker',
  nextSpeaker: 'Next speaker',
  upcomingSpeakers: 'Upcoming speakers',
  addSpeakers: 'Add speakers',
  addSpeaker: 'Add speaker',
  search: 'Search',
  yieldTime: 'Yield time',
  yieldTo: 'Yield time to',
  settings: 'Settings',
  timePerSpeaker: 'Time per speaker',
  minutes: 'Minutes',
  seconds: 'Seconds',
  save: 'Save',
  remove: 'Remove',
  moveUp: 'Move up',
  moveDown: 'Move down',
  noPresent: 'No delegations present. Take roll call first.',
  dragToReorder: 'Hold and drag to reorder',

  mostDisruptive: 'Most disruptive motion',
  moreMotions: 'More motions',
  approve: 'Passed',
  reject: 'Failed',
  clearMotions: 'Clear motions',
  addMotion: 'Add motion',
  motionType: 'Motion type',
  modCaucus: 'Moderated caucus',
  unmodCaucus: 'Unmoderated caucus',
  customMotion: 'Custom motion',
  topicLabel: 'Topic',
  durationMin: 'Duration (minutes)',
  speakerTimeSec: 'Time per speaker (seconds)',
  proposedBy: 'Proposed by',
  selectDelegation: 'Select delegation',
  noMotions: 'No motions yet',
  add: 'Add',
  activeMotion: 'Last approved motion',
  perSpeaker: 'per speaker',
  tabMod: 'Mod',
  tabUnmod: 'Unmod',
  tabCustom: 'Custom',
  duration: 'Duration',
  clickToContinue: 'Click to continue',
  
  extendTime:'Extend time',

  voteTypeLabel: 'Voting type',
  procedural: 'Procedural',
  substantive: 'Substantive',
  requiredMajority: 'Required majority',
  simpleMajority: 'Simple majority',
  qualifiedMajority: 'Qualified majority',
  configureVote: 'Configure vote',
  resetVote: 'Reset vote',
  submit: 'Submit',
  board: 'Board',
  inFavor: 'In favor',
  against: 'Against',
  abstention: 'Abstention',
  majorityLabel: 'Majority',
  proceduralVote: 'Procedural vote',
  substantiveVote: 'Substantive vote',
  passing: 'Motion passes',
  failing: 'Does not pass',
  hideResults: 'Hide results',
  showResults: 'Show results',
  passed: 'Passed',
  failed: 'Failed',
  congrats: 'Congratulations!',
  sorry: 'Sorry :(',
  noVote: 'No vote in progress',
  voteFinished: 'Voting finished',
  passTurn: 'Pass',
  secondRound: 'Second round: delegations that passed',
  withRights: 'With rights',
  rightsSpeakers: 'Speakers with rights',
  noRightsSpeakers: 'Nobody has asked for rights',

  speechesCount: 'Speeches',
  motionsCount: 'Motions proposed',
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