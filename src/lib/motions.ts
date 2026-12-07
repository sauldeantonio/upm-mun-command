import type { Motion, MotionKind } from '../types';

// Cuanto menor el número, más disruptiva
const kindRank: Record<MotionKind, number> = {
  unmod: 0,
  mod: 1,
  custom: 2,
};

// Orden: primero por tipo y, dentro del mismo tipo, la de mayor duración primero.
// Si hay empate total, manda el orden en que se propusieron.
export function sortMotions(motions: Motion[]): Motion[] {
  return [...motions].sort(
    (a, b) => kindRank[a.kind] - kindRank[b.kind] || b.durationSec - a.durationSec
  );
}

// 600 -> "10 min", 90 -> "1:30"
export function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}:${String(s).padStart(2, '0')}` : `${m} min`;
}