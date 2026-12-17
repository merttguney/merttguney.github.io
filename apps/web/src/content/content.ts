/**
 * Site content. The source of truth is the `site_content` row in Neon (edited in the admin
 * panel or over MCP). `content.json` is the last validated snapshot of it: `npm run sync`
 * refreshes it, CI syncs before every build, and the build falls back to it if Neon is down.
 * Don't hand-edit content.json: the next sync overwrites it.
 */
import data from "./content.json";
import type { Content, Localized } from "./schema.ts";

// Validated against contentSchema by scripts/sync-content.ts and scripts/validate-content.ts.
export const content = data as unknown as Content;
export const { profile, interests, about, projects, experience, skills, education, certificates, ui } = content;

/** A ui string by dotted key ("nav.about", "copy"); undefined if the key is missing. */
export function uiText(path: string): Localized | undefined {
  const [a, b] = path.split(".");
  const v = ui[a ?? ""];
  if (!v) return undefined;
  if (b === undefined) return typeof v.tr === "string" ? (v as Localized) : undefined;
  return (v as Record<string, Localized>)[b];
}
