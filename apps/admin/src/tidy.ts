/**
 * The form shows optional fields as empty boxes ("+ Detay sayfası ekle" adds them all), but the schema
 * wants an optional field either filled or absent. Returns a copy without the ones left empty.
 * A half-filled pair (only TR or only EN) stays, so the missing translation is still reported.
 */
const OPTIONAL_DETAIL = ["period", "role", "architecture", "results"];

const isEmpty = (v: unknown): boolean =>
  typeof v === "string" ? !v.trim() : !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v).every(isEmpty);

export function dropEmptyOptionals<T>(content: T): T {
  const copy = structuredClone(content) as T & { projects?: Record<string, unknown>[] };
  for (const p of Array.isArray(copy.projects) ? copy.projects : []) {
    if (isEmpty(p.link)) delete p.link;
    const d = p.detail as Record<string, unknown> | undefined;
    if (d) for (const k of OPTIONAL_DETAIL) if (isEmpty(d[k])) delete d[k];
  }
  return copy;
}
