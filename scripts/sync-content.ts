/**
 * Pulls content from Neon, validates it and refreshes apps/web/src/content/content.json.
 *
 *   npm run sync            fetch → validate → write snapshot if it changed
 *   npm run sync -- --strict  fail if Neon can't be reached (default: keep the snapshot)
 *
 * Invalid content always fails, so a bad edit in the admin never reaches the site.
 * In GitHub Actions it writes `changed=true|false` to $GITHUB_OUTPUT.
 */
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contentSchema } from "../apps/web/src/content/schema.ts";
import { fetchContent } from "./neon.ts";

const snapshot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../apps/web/src/content/content.json");
const strict = process.argv.includes("--strict");

const output = (changed: boolean) => {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
};

let remote: Awaited<ReturnType<typeof fetchContent>>;
try {
  remote = await fetchContent();
} catch (err) {
  const msg = `could not reach Neon (${(err as Error).message})`;
  if (strict) {
    console.error(`✗ ${msg}`);
    process.exit(1);
  }
  console.warn(`! ${msg}; building from the committed snapshot`);
  output(false);
  process.exit(0);
}

const parsed = contentSchema.safeParse(remote.data);
if (!parsed.success) {
  console.error("✗ content in Neon is invalid; the site was not updated:");
  for (const i of parsed.error.issues) console.error(`  - ${i.path.join(".")}: ${i.message}`);
  process.exit(1);
}

const next = JSON.stringify(parsed.data, null, 2) + "\n";
const prev = readFileSync(snapshot, "utf8");
const changed = next !== prev;
if (changed) writeFileSync(snapshot, next);
output(changed);
console.log(`✓ content from Neon (updated ${remote.updatedAt}): ${changed ? "snapshot updated" : "no change"}`);
