export type Lang = 'es' | 'en';

export type Country = {
  id: string;
  flag: string; // código ISO de 2 letras
  name: Record<Lang, string>;
};

export type DelegationStats = { speeches: number; motions: number }

export type Committee = {
  id: string;
  name: string;
  short: string;
  lang: Lang;
  color: string;
  topics: [string, string];
  delegations: string[];
  names?: Record<string, Partial<Record<Lang, string>>>; // nombres específicos del comité (opcional)
};

export type Attendance = 'PV' | 'P' | 'A';
export type View = 'speakers' | 'motions' | 'mod' | 'unmod' | 'single' | 'vote';

//Mociones
export type MotionKind = 'mod' | 'unmod' | 'custom';

export type Motion = {
  id: string;
  kind: MotionKind;
  proposer: string;     // id del país que la propone
  durationSec: number;  // duración total en segundos
  topic?: string;       // solo mod y custom
  speakerSec?: number;  // solo mod: tiempo por orador
};

export type VoteType = 'procedural' | 'substantive';
export type MajorityKind = 'simple' | 'qualified';
export type VoteChoice = 'for' | 'against' | 'abstain' | 'pass';

export type VoteConfig = { type: VoteType; majority: MajorityKind };
export type VoteState = VoteConfig & {
  votes: Record<string, VoteChoice>;
  rights: string[]; // delegaciones con derechos pendientes de hablar, en orden
};

export const VIEWS: View[] = ['speakers', 'motions', 'mod', 'unmod', 'single', 'vote'];

export type SavedCommittee = {
  topic: string | null;
  attendance: Record<string, Attendance>;
  stats: Record<string, DelegationStats>;
};