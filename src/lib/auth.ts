import { committees } from '../data/committees';
import type { Committee } from '../types';

// "UN Women" -> "UNWomen"
const base = (c: Committee) => c.short.replace(/\s+/g, '');

// Usuario: las siglas. Contraseña: las siglas + "Chair2027"
const passwordOf = (c: Committee) => `${base(c)}Chair2027`;

export function authenticate(username: string, password: string): Committee | null {
  const u = username.trim().replace(/\s+/g, '').toLowerCase();
  return (
    committees.find((c) => base(c).toLowerCase() === u && passwordOf(c) === password.trim()) ?? null
  );
}