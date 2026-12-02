export type Lang = 'es' | 'en';

export type Country = {
  id: string;
  flag: string; // código ISO de 2 letras
  name: Record<Lang, string>;
};

export type Committee = {
  id: string;
  name: string;
  short: string;
  lang: Lang;
  color: string;
  topics: [string, string];
  delegations: string[];
  names?: Record<string, Record<Lang, string>>; // nombres específicos del comité (opcional)
};

export type Attendance = 'PV' | 'P' | 'A';
export type View = 'speakers' | 'motions' | 'mod' | 'unmod' | 'single' | 'vote';