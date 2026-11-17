import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Attendance, View } from '../types';

type SessionState = {
  committeeId: string | null;
  topic: string | null;
  attendance: Record<string, Attendance>; // delegationId -> PV | P | A
  view: View;

  selectCommittee: (id: string) => void;
  leaveCommittee: () => void;
  setTopic: (topic: string) => void;
  setAttendance: (delegationId: string, value: Attendance) => void;
  setView: (view: View) => void;
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      committeeId: null,
      topic: null,
      attendance: {},
      view: 'speakers',

      selectCommittee: (id) => set({ committeeId: id, topic: null, attendance: {}, view: 'speakers' }),
      leaveCommittee: () => set({ committeeId: null, topic: null, attendance: {}, view: 'speakers' }),
      setTopic: (topic) => set({ topic }),
      setAttendance: (delegationId, value) =>
        set((s) => ({ attendance: { ...s.attendance, [delegationId]: value } })),
      setView: (view) => set({ view }),
    }),
    { name: 'upm-mun-session' } // clave en localStorage
  )
);