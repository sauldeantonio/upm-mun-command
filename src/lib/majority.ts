import type { MajorityKind } from '../types';

// Votos a favor necesarios, con n delegaciones votantes
export function majorityNeeded(n: number, kind: MajorityKind): number {
  return kind === 'simple' ? Math.floor(n / 2) + 1 : Math.ceil((2 * n) / 3);
}