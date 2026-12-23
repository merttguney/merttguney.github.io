/**
 * Turns the site content into numbered notes for the model. Each note holds both languages, so the
 * model can answer TR and EN questions from one set. Note ids double as citation targets in the
 * widget (apps/web/src/ask.ts maps them to page sections).
 */
import type { Content, Localized, TextOrLocalized } from "../../apps/web/src/content/schema.ts";
import { mdText } from "../../apps/web/src/md.ts";

export type Chunk = { id: string; title: string; body: string };

const both = (v: Localized | null | undefined) => (v ? `${v.en}\n${v.tr}` : "");
const plain = (v: TextOrLocalized) => (typeof v === "string" ? v : `${v.en} / ${v.tr}`);
const lines = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join("\n");

/** A role that continues next to the main one, such as a student club. */
const ongoing = (j: Content["experience"][number]) => /present/i.test(j.period.en);

export function chunksFrom(c: Content): Chunk[] {
  const p = c.profile;
  const out: Chunk[] = [
    {
      id: "timeline",
      title: "Timeline",
      body: lines(
        "Current status and all roles, newest first.",
        `Current: ${p.now.t.en} (${p.now.d.en})`,
        `Studying: ${p.study.t.en}, ${p.study.d.en}`,
        ...c.experience.map(
          (j) => `- ${j.period.en}${j.current ? " (CURRENT)" : ongoing(j) ? " (ongoing)" : ""}: ${j.title.en} at ${plain(j.org)}`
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
      // By slug, so a source still points at the right card when projects were reordered but not yet published.
      id: `project-${pr.slug ?? i}`,
      title: pr.title.en,
      body: lines(
        `Project: ${pr.title.en} / ${pr.title.tr} (${plain(pr.org)}) — ${pr.badge.en}`,
        both(pr.desc),
        ...(pr.points ?? []).map(both),
        `Stack: ${pr.stack.join(", ")}`,
        pr.link && `Link: ${pr.link}`,
        // The project page's long text, English only to keep the context small.
        pr.detail?.period?.en && `Period: ${pr.detail.period.en}`,
        pr.detail?.role?.en && `Role: ${pr.detail.role.en}`,
        pr.detail && `Problem: ${mdText(pr.detail.problem.en)}`,
        pr.detail && `What was built: ${mdText(pr.detail.solution.en)}`,
        pr.detail?.architecture?.en && `Architecture: ${mdText(pr.detail.architecture.en)}`,
        pr.detail?.results?.en && `Outcome: ${mdText(pr.detail.results.en)}`
      )
    })
  );
  c.experience.forEach((j, i) =>
    out.push({
      id: `job-${i}`,
      title: `${j.title.en} · ${plain(j.org)}`,
      body: lines(
        `Role: ${j.title.en} / ${j.title.tr} at ${plain(j.org)} (${j.period.en})${j.current ? ", current role" : ongoing(j) ? ", still ongoing" : ", past role"}`,
        both(j.d),
        // Without this the model fills in a likely language ("a RAG chatbot, so Python").
        "(No other language or tool is stated for this role.)"
      )
    })
  );
  (c.posts ?? [])
    .filter((x) => x.published)
    .forEach((x) =>
      out.push({
        id: `post-${x.slug}`,
        title: x.title.en,
        body: lines(`Blog post (${x.date}): ${x.title.en} / ${x.title.tr}`, x.summary.en, mdText(x.body.en))
      })
    );
  return out;
}
