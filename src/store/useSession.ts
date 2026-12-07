import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Attendance, Motion, View } from '../types';

type SessionState = {
  committeeId: string | null;
  topic: string | null;
  attendance: Record<string, Attendance>;
  view: View;

  // Lista de oradores
  speakerSeconds: number;
  currentSpeaker: string | null;
  queue: string[];

  // Mociones
  motions: Motion[];
  activeMotion: Motion | null; // la última aprobada (la usarán Mod y Unmod)

  selectCommittee: (id: string) => void;
  leaveCommittee: () => void;
  setTopic: (topic: string) => void;
  setAttendance: (countryId: string, value: Attendance) => void;
  setView: (view: View) => void;

  setSpeakerSeconds: (seconds: number) => void;
  addSpeaker: (countryId: string) => void;
  nextSpeaker: () => void;
  removeFromQueue: (countryId: string) => void;
  moveInQueue: (index: number, delta: -1 | 1) => void;
  yieldTo: (countryId: string) => void;

  addMotion: (motion: Omit<Motion, 'id'>) => void;
  removeMotion: (id: string) => void;
  approveMotion: (id: string) => void;
  clearMotions: () => void;
};

const emptySpeakers = { speakerSeconds: 60, currentSpeaker: null, queue: [] };
const emptyMotions = { motions: [], activeMotion: null };

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      committeeId: null,
      topic: null,
      attendance: {},
      view: 'speakers',
      ...emptySpeakers,
      ...emptyMotions,

      selectCommittee: (id) =>
        set({
          committeeId: id,
          topic: null,
          attendance: {},
          view: 'speakers',
          ...emptySpeakers,
          ...emptyMotions,
        }),
      leaveCommittee: () =>
        set({
          committeeId: null,
          topic: null,
          attendance: {},
          view: 'speakers',
          ...emptySpeakers,
          ...emptyMotions,
        }),
      setTopic: (topic) => set({ topic }),
      setAttendance: (countryId, value) =>
        set((s) => ({ attendance: { ...s.attendance, [countryId]: value } })),
      setView: (view) => set({ view }),

      setSpeakerSeconds: (seconds) => set({ speakerSeconds: seconds }),

      addSpeaker: (countryId) =>
        set((s) => {
          if (s.currentSpeaker === countryId || s.queue.includes(countryId)) return {};
          if (s.currentSpeaker === null) return { currentSpeaker: countryId };
          return { queue: [...s.queue, countryId] };
        }),

      nextSpeaker: () =>
        set((s) => ({ currentSpeaker: s.queue[0] ?? null, queue: s.queue.slice(1) })),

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

      // Ceder tiempo: la delegación mantiene su sitio en la cola
      yieldTo: (countryId) => set({ currentSpeaker: countryId }),

      addMotion: (motion) =>
        set((s) => ({
          motions: [...s.motions, { ...motion, id: crypto.randomUUID() }],
        })),

      removeMotion: (id) =>
        set((s) => ({ motions: s.motions.filter((m) => m.id !== id) })),

      // Al aprobar una moción, el resto se descartan y se salta a su pantalla
      approveMotion: (id) =>
        set((s) => {
          const m = s.motions.find((x) => x.id === id);
          if (!m) return {};
          const view: View = m.kind === 'mod' ? 'mod' : m.kind === 'unmod' ? 'unmod' : s.view;
          return { activeMotion: m, motions: [], view };
        }),

      clearMotions: () => set({ motions: [] }),
    }),
    { name: 'upm-mun-session' }
  )
);
