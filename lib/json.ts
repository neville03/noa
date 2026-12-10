/** Safe JSON parse for string-typed JSON columns. */
export function pj<T>(s: string | null | undefined, fallback: T): T {
  if (!s) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export const sj = (v: unknown) => JSON.stringify(v);
