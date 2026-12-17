/**
 * Validates site content before build (run in CI and by `npm run check`):
 *  1. content matches the zod schema (both languages present, URLs valid, …)
 *  2. every referenced asset exists under apps/web/public
 *  3. every data-i18n key used in index.html resolves to a ui string
 * Exits non-zero with a readable list of problems.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { content } from "../apps/web/src/content/content.ts";
import { contentSchema } from "../apps/web/src/content/schema.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const web = path.join(root, "apps/web");
const problems: string[] = [];

const parsed = contentSchema.safeParse(content);
if (!parsed.success) {
  for (const issue of parsed.error.issues) problems.push(`content.${issue.path.join(".")}: ${issue.message}`);
}

for (const asset of [content.profile.cvUrl, content.profile.photo]) {
  if (!existsSync(path.join(web, "public", asset))) problems.push(`missing asset: apps/web/public/${asset}`);
}

const html = readFileSync(path.join(web, "index.html"), "utf8");
const ui = content.ui as Record<string, unknown>;
for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) {
  const value = key!.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], ui);
  if (!value) problems.push(`index.html: data-i18n="${key}" has no ui string`);
}

if (problems.length) {
  console.error(`✗ content validation failed (${problems.length}):\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
console.log(
  `✓ content valid: ${content.projects.length} projects, ${content.experience.length} roles, ${content.skills.length} skill groups`
);
