/** The questions the site itself offers. Their answers are prepared ahead of time (see the function's `warm` call). */
import { T } from "../../apps/web/src/ask-view.ts";
import { questionText } from "../../apps/web/src/parts.ts";
import type { Content } from "../../apps/web/src/content/schema.ts";
import type { Lang } from "./core.ts";

export function readyQuestions(content: Content): { q: string; lang: Lang }[] {
  return (["tr", "en"] as const).flatMap((lang) =>
    [...T.suggestions[lang], ...content.projects.map((p) => questionText(p, lang))].filter(Boolean).map((q) => ({ q, lang }))
  );
}
