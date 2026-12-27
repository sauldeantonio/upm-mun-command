import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { hybridStorage } from '../lib/cookieStorage';
import type { Attendance, DelegationStats, Motion, View, VoteChoice, VoteConfig, VoteState, SavedCommittee } from '../types';


type SessionState = {
  committeeId: string | null;
  topic: string | null;
  attendance: Record<string, Attendance>;
  view: View;
  modTopic: string;
  modTotalSeconds: number;

  // Lista de oradores
  speakerSeconds: number;
  currentSpeaker: string | null;
  queue: string[];

  // Mociones
  motions: Motion[];
  activeMotion: Motion | null;

  // Caucus moderado (lista de oradores propia)
  modSpeakerSeconds: number;
  modCurrent: string | null;
  modQueue: string[];

  //Caucus no moderado
  unmodSeconds: number;

  //Single speaker
  singleSeconds: number;
  singleSpeaker: string | null;

  //votos
  vote: VoteState | null; // null = no hay votación configurada
  rightsSeconds: number; // tiempo por orador de los derechos

  //persistencia
  stats: Record<string, DelegationStats>; // intervenciones por delegación
  speechCounted: boolean;                 // ¿ya se contó el turno actual?
  saved: Record<string, SavedCommittee>; // copia por comité, para retomarlo al volver a entrar

  startSpeech: () => void;

  selectCommittee: (id: string) => void;
  leaveCommittee: () => void;
  setTopic: (topic: string) => void;
  setAttendance: (countryId: string, value: Attendance) => void;
  setAllAttendance: (countryIds: string[], value: Attendance) => void;
  setView: (view: View) => void;

  setSpeakerSeconds: (seconds: number) => void;
  addSpeaker: (countryId: string) => void;
  nextSpeaker: () => void;
  removeFromQueue: (countryId: string) => void;
  moveInQueue: (index: number, delta: -1 | 1) => void;
  yieldTo: (countryId: string) => void;
  reorderQueue: (from: number, to: number) => void;
  reorderModQueue: (from: number, to: number) => void;

  addMotion: (motion: Omit<Motion, 'id'>) => void;
  removeMotion: (id: string) => void;
  approveMotion: (id: string) => void;
  clearMotions: () => void;

  setModSpeakerSeconds: (seconds: number) => void;
  addModSpeaker: (countryId: string) => void;
  nextModSpeaker: () => void;
  removeFromModQueue: (countryId: string) => void;
  moveInModQueue: (index: number, delta: -1 | 1) => void;
  yieldToMod: (countryId: string) => void;
  setModSettings: (s: { topic: string; totalSeconds: number; speakerSeconds: number }) => void;

  setUnmodSeconds: (seconds: number) => void;

  setSingleSeconds: (seconds: number) => void;
  setSingleSpeaker: (countryId: string | null) => void;

  startVote: (config: VoteConfig) => void;
  resetVote: () => void;
  castVote: (countryId: string, choice: VoteChoice, withRights?: boolean) => void;
  nextRightsSpeaker: () => void;
  setRightsSeconds: (seconds: number) => void;
};

const emptySpeakers = { speakerSeconds: 60, currentSpeaker: null, queue: [] };
const emptyMotions = { motions: [], activeMotion: null };
const emptyMod = {
  modSpeakerSeconds: 60,
  modCurrent: null,
  modQueue: [],
  modTopic: '',
  modTotalSeconds: 600,
};
const emptyUnmod = { unmodSeconds: 600 };
const emptySingle = { singleSeconds: 60, singleSpeaker: null };
const emptyVote = { vote: null, rightsSeconds: 60 };
const emptyStats = { stats: {} as Record<string, DelegationStats>, speechCounted: false };

// Suma 1 a un contador de una delegación
const bump = (
  stats: Record<string, DelegationStats>,
  id: string,
  field: keyof DelegationStats,
): Record<string, DelegationStats> => {
  const prev = stats[id] ?? { speeches: 0, motions: 0 };
  return { ...stats, [id]: { ...prev, [field]: prev[field] + 1 } };
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      committeeId: null,
      topic: null,
      attendance: {},
      view: 'speakers',
      ...emptySpeakers,
      ...emptyMotions,
      ...emptyMod,
      ...emptyUnmod,
      ...emptySingle,
      ...emptyVote,
      ...emptyStats,
      saved: {},

      // Entrar: recupera tema, pasar lista y estadísticas guardados de ese comité (si los hay)
      selectCommittee: (id) =>
        set((s) => {
          const prev = s.saved[id];
          return {
            committeeId: id,
            view: 'speakers',
            ...emptySpeakers,
            ...emptyMotions,
            ...emptyMod,
            ...emptyUnmod,
            ...emptySingle,
            ...emptyVote,
            ...emptyStats,
            topic: prev?.topic ?? null,
            attendance: prev?.attendance ?? {},
            stats: prev?.stats ?? {},
          };
        }),

      // Salir: guarda esas tres cosas del comité actual y limpia el resto
      leaveCommittee: () =>
        set((s) => ({
          saved: s.committeeId
            ? {
                ...s.saved,
                [s.committeeId]: { topic: s.topic, attendance: s.attendance, stats: s.stats },
              }
            : s.saved,
          committeeId: null,
          topic: null,
          attendance: {},
          view: 'speakers',
          ...emptySpeakers,
          ...emptyMotions,
          ...emptyMod,
          ...emptyUnmod,
          ...emptySingle,
          ...emptyVote,
          ...emptyStats,
        })),
      setTopic: (topic) => set({ topic }),
      setAttendance: (countryId, value) =>
        set((s) => ({ attendance: { ...s.attendance, [countryId]: value } })),
      setAllAttendance: (countryIds, value) =>
        set((s) => ({
          attendance: {
            ...s.attendance,
            ...Object.fromEntries(countryIds.map((id) => [id, value])),
          },
        })),
      setView: (view) => set({ view }),

      // ---- Lista de oradores ----
      setSpeakerSeconds: (seconds) => set({ speakerSeconds: seconds }),

      addSpeaker: (countryId) =>
        set((s) => {
          if (s.currentSpeaker === countryId || s.queue.includes(countryId)) return {};
          if (s.currentSpeaker === null) return { currentSpeaker: countryId };
          return { queue: [...s.queue, countryId] };
        }),

      nextSpeaker: () =>
        set((s) => ({
          currentSpeaker: s.queue[0] ?? null,
          queue: s.queue.slice(1),
          speechCounted: false, // turno nuevo, todavía sin contar
        })),

      removeFromQueue: (countryId) =>
        set((s) => ({ queue: s.queue.filter((id) => id !== countryId) })),

      moveInQueue: (index, delta) =>
        set((s) => {
          const target = index + delta;
          if (target < 0 || target >= s.queue.length) return {};
          const q = [...s.queue];
          [q[index], q[target]] = [q[target], q[index]];
          return { queue: q };
        }),

      yieldTo: (countryId) => set({ currentSpeaker: countryId }),
      // Cuenta la intervención del orador actual, una sola vez por turno
      startSpeech: () =>
        set((s) =>
          !s.currentSpeaker || s.speechCounted
            ? {}
            : { speechCounted: true, stats: bump(s.stats, s.currentSpeaker, 'speeches') }
        ),
      reorderQueue: (from, to) =>
      set((s) => {
        const q = [...s.queue];
        const [item] = q.splice(from, 1);
        q.splice(to, 0, item);
        return { queue: q };
      }),
      

      // ---- Mociones ----
      addMotion: (motion) =>
        set((s) => ({
          motions: [...s.motions, { ...motion, id: crypto.randomUUID() }],
          stats: bump(s.stats, motion.proposer, 'motions'),
        })),

      removeMotion: (id) =>
        set((s) => ({ motions: s.motions.filter((m) => m.id !== id) })),

      // Al aprobar: el resto de mociones decaen y se salta a su pantalla.
      // Si es moderada, se prepara una lista de oradores nueva con su tiempo por orador.
      approveMotion: (id) =>
        set((s) => {
          const m = s.motions.find((x) => x.id === id);
          if (!m) return {};
          const view: View = m.kind === 'mod' ? 'mod' : 'unmod';
          const mod =
            m.kind === 'mod'
              ? {
                  modSpeakerSeconds: m.speakerSec ?? s.modSpeakerSeconds,
                  modCurrent: null,
                  modQueue: [],
                  modTopic: m.topic ?? '',
                  modTotalSeconds: m.durationSec,
                }
              : {};
              const unmod = m.kind !== 'mod' ? { unmodSeconds: m.durationSec } 
              : {}; 
          return { activeMotion: m, motions: [], view, ...mod, ...unmod};
        }),

      clearMotions: () => set({ motions: [] }),

      // ---- Caucus ----
      setModSpeakerSeconds: (seconds) => set({ modSpeakerSeconds: seconds }),
      setModSettings: ({ topic, totalSeconds, speakerSeconds }) =>
        set({ modTopic: topic, modTotalSeconds: totalSeconds, modSpeakerSeconds: speakerSeconds }),
      setUnmodSeconds: (seconds) => set({ unmodSeconds: seconds }),
      setSingleSeconds: (seconds) => set({ singleSeconds: seconds }),
      setSingleSpeaker: (countryId) => set({ singleSpeaker: countryId }),

      // Configurar (o reconfigurar) siempre deja la votación en blanco
      startVote: (config) => set({ vote: { ...config, votes: {}, rights: [] } }),
      castVote: (countryId, choice, withRights = false) =>
        set((s) => {
          if (!s.vote) return {};
          const rights =
            withRights && !s.vote.rights.includes(countryId)
              ? [...s.vote.rights, countryId]
              : s.vote.rights;
          return { vote: { ...s.vote, votes: { ...s.vote.votes, [countryId]: choice }, rights } };
        }),

      // Reiniciar: borra los votos pero mantiene la configuración
      resetVote: () => set((s) => (s.vote ? { vote: { ...s.vote, votes: {}, rights: [] } } : {})),

      addModSpeaker: (countryId) =>
        set((s) => {
          if (s.modCurrent === countryId || s.modQueue.includes(countryId)) return {};
          if (s.modCurrent === null) return { modCurrent: countryId };
          return { modQueue: [...s.modQueue, countryId] };
        }),

      nextModSpeaker: () =>
        set((s) => ({ modCurrent: s.modQueue[0] ?? null, modQueue: s.modQueue.slice(1) })),

      removeFromModQueue: (countryId) =>
        set((s) => ({ modQueue: s.modQueue.filter((id) => id !== countryId) })),

      moveInModQueue: (index, delta) =>
        set((s) => {
          const target = index + delta;
          if (target < 0 || target >= s.modQueue.length) return {};
          const q = [...s.modQueue];
          [q[index], q[target]] = [q[target], q[index]];
          return { modQueue: q };
        }),

      yieldToMod: (countryId) => set({ modCurrent: countryId }),
      reorderModQueue: (from, to) =>
        set((s) => {
          const q = [...s.modQueue];
          const [item] = q.splice(from, 1);
          q.splice(to, 0, item);
          return { modQueue: q };
        }),
      nextRightsSpeaker: () =>
        set((s) => (s.vote ? { vote: { ...s.vote, rights: s.vote.rights.slice(1) } } : {})),

      setRightsSeconds: (seconds) => set({ rightsSeconds: seconds })        
    }),
    
    
    { name: 'upm-mun-session', storage: createJSONStorage(() => hybridStorage) }
  )
);
