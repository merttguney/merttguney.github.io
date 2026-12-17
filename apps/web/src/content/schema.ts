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

export const projectSchema = z
  .object({
    badge: localized,
    org: textOrLocalized,
    title: localized,
    desc: localized,
    points: z.array(localized).optional(),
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

export const uiSchema = z.record(z.union([localized, z.record(localized)]));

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
    ui: uiSchema
  })
  .strict();

export type Localized = z.infer<typeof localized>;
export type TextOrLocalized = z.infer<typeof textOrLocalized>;
export type Content = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Job = z.infer<typeof jobSchema>;
