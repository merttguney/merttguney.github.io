import { z } from "zod";

export const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1)
});

export const projectSchema = z.object({
  title: z.string().min(1),
  type: z.string().min(1),
  year: z.string().min(1),
  description: z.string().min(1),
  tags: z.array(z.string().min(1))
});

export const experienceSchema = z.object({
  period: z.string().min(1),
  title: z.string().min(1),
  organization: z.string().min(1).optional(),
  description: z.string().min(1)
});

export const skillSchema = z.object({
  group: z.string().min(1),
  items: z.array(z.string().min(1))
});

export const portfolioSchema = z.object({
  profile: z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    location: z.string().min(1).default("Istanbul, Turkey"),
    tagline: z.string().min(1),
    summary: z.string().min(1),
    about: z.string().min(1),
    aboutHeading: z.string().min(1).optional(),
    highlight: z.string().min(1).optional(),
    contactLead: z.string().min(1).optional(),
    email: z.string().email(),
    linkedin: z.string().url(),
    github: z.string().url(),
    cvUrl: z.string().min(1)
  }),
  metrics: z.array(metricSchema),
  projects: z.array(projectSchema),
  experience: z.array(experienceSchema),
  skills: z.array(skillSchema)
});

export type Metric = z.infer<typeof metricSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Portfolio = z.infer<typeof portfolioSchema>;
