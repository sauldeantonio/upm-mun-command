import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Attendance, View } from '../types';

type SessionState = {
  committeeId: string | null;
  topic: string | null;
  attendance: Record<string, Attendance>;
  view: View;

  // Lista de oradores
  speakerSeconds: number;        // tiempo por orador
  currentSpeaker: string | null; // id de país
  queue: string[];               // próximos oradores, en orden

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
};

const emptySpeakers = { speakerSeconds: 60, currentSpeaker: null, queue: [] };

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      committeeId: null,
      topic: null,
      attendance: {},
      view: 'speakers',
      ...emptySpeakers,

      selectCommittee: (id) =>
        set({ committeeId: id, topic: null, attendance: {}, view: 'speakers', ...emptySpeakers }),
      leaveCommittee: () =>
        set({ committeeId: null, topic: null, attendance: {}, view: 'speakers', ...emptySpeakers }),
      setTopic: (topic) => set({ topic }),
      setAttendance: (countryId, value) =>
        set((s) => ({ attendance: { ...s.attendance, [countryId]: value } })),
      setView: (view) => set({ view }),

      setSpeakerSeconds: (seconds) => set({ speakerSeconds: seconds }),

      // Si no habla nadie, el primero pasa a ser el orador actual; si no, va a la cola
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

      
      // Ceder tiempo: el orador actual es sustituido por otra delegación,
      // que mantiene su sitio en la cola (puede estar dos veces a la vez)
      yieldTo: (countryId) => set({ currentSpeaker: countryId }),
    }),
    { name: 'upm-mun-session' }
  )
);
