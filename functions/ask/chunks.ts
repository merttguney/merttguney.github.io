/**
 * Turns the site content into retrieval chunks. Each chunk holds both languages, so one embedding
 * serves TR and EN questions (half the embedding calls, and the model answers in either language).
 */
import type { Content, Localized, TextOrLocalized } from "../../apps/web/src/content/schema.ts";

export type Chunk = { id: string; title: string; body: string };

const both = (v: Localized | null | undefined) => (v ? `${v.en}\n${v.tr}` : "");
const plain = (v: TextOrLocalized) => (typeof v === "string" ? v : `${v.en} / ${v.tr}`);
const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join("\n");

/** Always sent with every question, so "now / current / latest" questions never depend on retrieval. */
export const PINNED = "timeline";

export function chunksFrom(c: Content): Chunk[] {
  const p = c.profile;
  const out: Chunk[] = [
    {
      id: PINNED,
      title: "Timeline (current status and all roles, newest first)",
      body: lines(
        `Current: ${p.now.t.en} (${p.now.d.en})`,
        `Studying: ${p.study.t.en}, ${p.study.d.en}`,
        ...c.experience.map(
          (j) => `- ${j.period.en}${j.current ? " (CURRENT)" : ""}: ${j.title.en} at ${plain(j.org)}`
        )
      )
    },
    {
      id: "profile",
      title: "Profile",
      body: lines(
        `${p.name}: ${p.role.en} / ${p.role.tr}`,
        `Location: ${plain(p.location)}`,
        `Availability: ${plain(p.available)}`,
        both(p.lead),
        `${p.now.label.en}: ${p.now.t.en}. ${p.now.d.en}`,
        `${p.study.label.en}: ${p.study.t.en}. ${p.study.d.en}`,
        `Contact: ${p.email} · LinkedIn ${p.linkedin} · GitHub ${p.github}`
      )
    },
    {
      id: "about",
      title: "About",
      body: lines(
        ...c.about.body.map(both),
        `Languages: ${plain(c.about.languages)}`,
        c.about.facts.map((f) => `${f.n} ${f.l.en}`).join(" · ")
      )
    },
    {
      id: "interests",
      title: "Interests",
      body: lines(both(c.interests.intro), ...c.interests.items.map((i) => `${i.t.en}: ${i.d.en}\n${i.t.tr}: ${i.d.tr}`))
    },
    {
      id: "skills",
      title: "Skills",
      body: c.skills.map((g) => `${g.g.en}: ${g.items.map(plain).join(", ")}`).join("\n")
    },
    {
      id: "education",
      title: "Education & certificates",
      body: lines(
        ...c.education.map((e) => `${e.period} ${e.t.en} — ${e.o.en}`),
        ...c.certificates.map((x) => `${x.date} ${x.t.en} (${x.o})`)
      )
    }
  ];
  c.projects.forEach((pr, i) =>
    out.push({
      id: `project-${i}`,
      title: pr.title.en,
      body: lines(
        `Project: ${pr.title.en} / ${pr.title.tr} (${plain(pr.org)}) — ${pr.badge.en}`,
        both(pr.desc),
        ...(pr.points ?? []).map(both),
        `Stack: ${pr.stack.join(", ")}`,
        pr.link && `Link: ${pr.link}`
      )
    })
  );
  c.experience.forEach((j, i) =>
    out.push({
      id: `job-${i}`,
      title: `${j.title.en} · ${plain(j.org)}`,
      body: lines(
        `Role: ${j.title.en} / ${j.title.tr} at ${plain(j.org)} (${j.period.en})${j.current ? ", current role" : ", past role"}`,
        both(j.d)
      )
    })
  );
  return out;
}
