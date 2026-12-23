/**
 * Content contract for the site. Every translatable field is { tr, en } and both
 * languages are required, so a missing translation fails `npm run validate` in CI.
 * The same schema is meant to validate content fetched from a CMS later (phase 2).
 */
import { z } from "zod";

const text = z.string().trim().min(1);
export const localized = z.object({ tr: text, en: text }).strict();
/** Plain string (same in both languages) or { tr, en }. */
export const textOrLocalized = z.union([text, localized]);
const url = z.string().url().startsWith("https://");
/** Path to a file under apps/web/public, e.g. "assets/cv.pdf". */
const asset = z.string().regex(/^[\w./-]+$/, "relative path without leading slash");

const iconKey = z.enum(["agent", "plug", "terminal", "search"]);
/** URL segment: lowercase words joined by hyphens ("text2sql-assistant"). */
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, digits and hyphens");
/** Long text in a small Markdown subset (see apps/web/src/md.ts). */
const markdown = localized;

export const profileSchema = z
  .object({
    name: text,
    email: z.string().email(),
    linkedin: url,
    github: url,
    cvUrl: asset,
    photo: asset,
    role: localized,
    location: localized,
    available: localized,
    headline: z.object({ tr: z.tuple([text, text, text]), en: z.tuple([text, text, text]) }).strict(),
    lead: localized,
    now: z.object({ label: localized, t: localized, d: localized }).strict(),
    study: z.object({ label: localized, t: localized, d: localized }).strict()
  })
  .strict();

export const interestsSchema = z
  .object({
    intro: localized,
    items: z.array(z.object({ icon: iconKey, t: localized, d: localized }).strict()).min(1),
    diagram: z.object({ agent: localized, hub: text, tools: z.array(text).min(1) }).strict()
  })
  .strict();

export const aboutSchema = z
  .object({
    body: z.array(localized).min(1),
    facts: z.array(z.object({ n: text, l: localized }).strict()),
    languages: localized
  })
  .strict();

/** The project's own page (/projects/<slug>/). Only projects with a detail get a page. */
export const projectDetailSchema = z
  .object({
    period: localized.optional(),
    role: localized.optional(),
    problem: markdown,
    solution: markdown,
    architecture: markdown.optional(),
    results: markdown.optional(),
    links: z.array(z.object({ label: localized, url }).strict()).optional()
  })
  .strict();

export const projectSchema = z
  .object({
    slug: slug.optional(),
    detail: projectDetailSchema.optional(),
    badge: localized,
    org: textOrLocalized,
    title: localized,
    desc: localized,
    points: z.array(localized).optional(),
    /** Short name and one-line note for the list on the first screen; projects without it are not listed there. */
    hero: z.object({ title: localized, note: localized }).strict().optional(),
    /** How the system works, step by step; `key` marks the main design decision, `note` explains it. */
    flow: z
      .object({
        steps: z.array(localized).min(2).max(6),
        key: z.number().int().nonnegative().optional(),
        note: localized.optional()
      })
      .strict()
      .optional(),
    /** A question about this project that a visitor can send to the assistant with one click. */
    question: localized.optional(),
    stack: z.array(text).min(1),
    link: url.optional(),
    size: z.literal("wide").optional()
  })
  .strict();

export const jobSchema = z
  .object({
    period: localized,
    current: z.boolean().optional(),
    title: localized,
    org: textOrLocalized,
    d: localized.nullable()
  })
  .strict();

export const skillGroupSchema = z.object({ g: localized, items: z.array(textOrLocalized).min(1) }).strict();

export const educationSchema = z.object({ period: text, t: localized, o: localized }).strict();

export const certificateSchema = z
  .object({ date: z.string().regex(/^\d{2}\.\d{4}$/, "MM.YYYY"), t: localized, o: text })
  .strict();

export const postSchema = z
  .object({
    slug,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD"),
    published: z.boolean(),
    title: localized,
    summary: localized,
    body: markdown,
    tags: z.array(text)
  })
  .strict();

export const uiSchema = z.record(z.string(), z.union([localized, z.record(z.string(), localized)]));

export const contentSchema = z
  .object({
    profile: profileSchema,
    interests: interestsSchema,
    about: aboutSchema,
    projects: z.array(projectSchema).min(1),
    experience: z.array(jobSchema).min(1),
    skills: z.array(skillGroupSchema).min(1),
    education: z.array(educationSchema),
    certificates: z.array(certificateSchema),
    posts: z.array(postSchema).optional(),
    ui: uiSchema
  })
  .strict()
  .superRefine((c, ctx) => {
    c.projects.forEach((p, i) => {
      if (p.detail && !p.slug) ctx.addIssue({ code: "custom", path: ["projects", i, "slug"], message: "a project with a detail page needs a slug" });
    });
    const dupes = (xs: (string | undefined)[]) => xs.filter((x, i) => x && xs.indexOf(x) !== i);
    for (const d of dupes(c.projects.map((p) => p.slug))) ctx.addIssue({ code: "custom", path: ["projects"], message: `duplicate slug "${d}"` });
    for (const d of dupes((c.posts ?? []).map((p) => p.slug))) ctx.addIssue({ code: "custom", path: ["posts"], message: `duplicate slug "${d}"` });
  });

export type Localized = z.infer<typeof localized>;
export type TextOrLocalized = z.infer<typeof textOrLocalized>;
export type Content = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Job = z.infer<typeof jobSchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;
export type Post = z.infer<typeof postSchema>;
