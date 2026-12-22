import assert from "node:assert/strict";
import { test } from "node:test";
import { dropEmptyOptionals } from "../apps/admin/src/tidy.ts";
import content from "../apps/web/src/content/content.json" with { type: "json" };
import { contentSchema, type Content } from "../apps/web/src/content/schema.ts";
import { md } from "../apps/web/src/md.ts";
import { withoutDrafts } from "../scripts/neon.ts";

const copy = () => structuredClone(content) as unknown as Content;

test("the snapshot is valid and holds no drafts (it is public)", () => {
  assert.ok(contentSchema.safeParse(content).success);
  assert.deepEqual(((content as { posts?: { published: boolean }[] }).posts ?? []).filter((p) => !p.published), []);
});

test("drafts are dropped, published posts stay", () => {
  const post = (published: unknown) => ({ published });
  assert.deepEqual(withoutDrafts({ posts: [post(true), post(false), post("true"), null] }), { posts: [post(true)] });
  assert.deepEqual(withoutDrafts({ a: 1 }), { a: 1 });
});

test("optional fields left empty in the admin don't block saving; half-filled ones do", () => {
  const c = copy();
  const p = c.projects.find((x) => x.detail)!;
  p.detail!.period = { tr: "", en: " " };
  assert.equal(contentSchema.safeParse(c).success, false);
  assert.ok(contentSchema.safeParse(dropEmptyOptionals(c)).success);
  assert.deepEqual(p.detail!.period, { tr: "", en: " " }, "the draft itself is not touched");
  p.detail!.period = { tr: "2026", en: "" };
  assert.equal(contentSchema.safeParse(dropEmptyOptionals(c)).success, false);
});

test("a missing translation or an unknown field is refused", () => {
  const c = copy();
  c.profile.lead.en = "";
  assert.equal(contentSchema.safeParse(c).success, false);
  assert.equal(contentSchema.safeParse({ ...copy(), extra: 1 }).success, false);
});

test("markdown can't inject HTML or leave the site through an internal-looking link", () => {
  assert.ok(!md('<img src=x onerror="alert(1)">').includes("<img"));
  for (const href of ["javascript:alert(1)", "//evil.example", "/\\evil.example", "http://x.example"])
    assert.ok(!md(`[x](${href})`).includes("<a "), href);
  assert.ok(md("[x](/blog/)").includes('<a href="/blog/">'));
});
