import type { StateStorage } from 'zustand/middleware';

const PREFIX = 'upmmun_';
// Campos que se guardan en cookies (el resto va a localStorage)
const COOKIE_FIELDS = ['committeeId', 'topic', 'attendance', 'stats', 'speechCounted'];
// Objeto { idComité: datos }: se guarda una cookie por comité
const SAVED = 'saved';
const SAVED_PREFIX = `${SAVED}_`;
const MAX_AGE = 60 * 60 * 24 * 30; // 30 días
const MAX_LEN = 3800;              // margen bajo el límite de ~4 KB por cookie

const last: Record<string, string | null> = {}; // para no reescribir cookies sin cambios

function readCookie(name: string): string | null {
  const key = `${PREFIX}${name}=`;
  const hit = document.cookie.split('; ').find((c) => c.startsWith(key));
  return hit ? decodeURIComponent(hit.slice(key.length)) : null;
}

// Nombres (sin prefijo) de las cookies de esta web que existen ahora mismo
function cookieNames(): string[] {
  return document.cookie
    .split('; ')
    .filter(Boolean)
    .map((c) => c.split('=')[0])
    .filter((n) => n.startsWith(PREFIX))
    .map((n) => n.slice(PREFIX.length));
}

// Devuelve false si el valor es demasiado grande para una cookie
function writeCookie(name: string, value: string | null): boolean {
  if (last[name] === value) return true;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  if (value === null) {
    document.cookie = `${PREFIX}${name}=; path=/; max-age=0; SameSite=Lax${secure}`;
    last[name] = null;
    return true;
  }
  const encoded = encodeURIComponent(value);
  if (encoded.length > MAX_LEN) return false;
  document.cookie = `${PREFIX}${name}=${encoded}; path=/; max-age=${MAX_AGE}; SameSite=Lax${secure}`;
  last[name] = value;
  return true;
}

export const hybridStorage: StateStorage = {
  getItem: (name) => {
    let parsed: { state: Record<string, unknown>; version?: number } | null = null;
    try {
      const raw = localStorage.getItem(name);
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }

    const fromCookies: Record<string, unknown> = {};
    for (const f of COOKIE_FIELDS) {
      const raw = readCookie(f);
      if (raw === null) continue;
      try {
        fromCookies[f] = JSON.parse(raw);
        last[f] = raw;
      } catch {
        /* cookie corrupta: se ignora */
      }
    }

    // Datos guardados por comité: lo que desbordó a localStorage + las cookies
    const saved: Record<string, unknown> = { ...((parsed?.state?.[SAVED] as object) ?? {}) };
    for (const n of cookieNames()) {
      if (!n.startsWith(SAVED_PREFIX)) continue;
      const raw = readCookie(n);
      if (raw === null) continue;
      try {
        saved[n.slice(SAVED_PREFIX.length)] = JSON.parse(raw);
        last[n] = raw;
      } catch {
        /* cookie corrupta: se ignora */
      }
    }
    if (Object.keys(saved).length > 0) fromCookies[SAVED] = saved;

    if (!parsed && Object.keys(fromCookies).length === 0) return null;
    // Las cookies mandan sobre lo que hubiera en localStorage
    return JSON.stringify({
      state: { ...(parsed?.state ?? {}), ...fromCookies },
      version: parsed?.version ?? 0,
    });
  },

  setItem: (name, value) => {
    const parsed = JSON.parse(value);
    const rest: Record<string, unknown> = { ...parsed.state };

    for (const f of COOKIE_FIELDS) {
      if (!(f in rest)) continue;
      const v = rest[f];
      delete rest[f];
      if (v === null || v === undefined) {
        writeCookie(f, null);
      } else if (!writeCookie(f, JSON.stringify(v))) {
        // Demasiado grande para una cookie: va a localStorage y se borra la cookie vieja
        writeCookie(f, null);
        rest[f] = v;
      }
    }

    // Una cookie por comité guardado
    const savedObj = (rest[SAVED] ?? {}) as Record<string, unknown>;
    delete rest[SAVED];
    const overflow: Record<string, unknown> = {};
    const keep = new Set<string>();
    for (const [id, data] of Object.entries(savedObj)) {
      const cookieName = SAVED_PREFIX + id;
      keep.add(cookieName);
      if (!writeCookie(cookieName, JSON.stringify(data))) {
        writeCookie(cookieName, null);
        overflow[id] = data; // demasiado grande: a localStorage
      }
    }
    // Se borran las cookies de comités que ya no están guardados
    for (const n of cookieNames()) {
      if (n.startsWith(SAVED_PREFIX) && !keep.has(n)) writeCookie(n, null);
    }
    if (Object.keys(overflow).length > 0) rest[SAVED] = overflow;

    localStorage.setItem(name, JSON.stringify({ ...parsed, state: rest }));
  },

  removeItem: (name) => {
    for (const f of COOKIE_FIELDS) writeCookie(f, null);
    for (const n of cookieNames()) {
      if (n.startsWith(SAVED_PREFIX)) writeCookie(n, null);
    }
    localStorage.removeItem(name);
  },
};