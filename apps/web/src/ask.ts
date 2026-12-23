/**
 * The assistant. Talks to the `ask` Neon Function, which answers from this site's content only.
 * Nothing is fetched until the visitor asks; answers are rendered as text, never HTML.
 *
 * There is one conversation, shown in one of two places:
 * - on the home page it sits in the first screen;
 * - the button in the top bar opens the same conversation in a panel, so a visitor who has scrolled
 *   down (or is on a project page) can ask without losing their place.
 * Project questions ("Ask the assistant: …") are answered right under the question.
 *
 * Kept from the first version, each for a reason: sources jump to the matching part of the page; an AI
 * notice and a "how it works" text (EU AI Act Art. 50 transparency, free-tier data use); contact actions
 * when the answer is about hiring or not on the site; follow-ups (the last 3 questions go along); copy
 * and thumbs up/down; dialog semantics in the panel (Esc closes, focus stays inside and returns).
 */
import { content } from "./content/content.ts";
import { chatMarkup, howParagraphs, suggestionButtons, T, type ErrorKey } from "./ask-view.ts";
import { ASK_ENDPOINT } from "./endpoint.ts";
import { blogUrl, postUrl, projectUrl } from "./pages.ts";
import type { Lang } from "./parts.ts";
import { publicUrl } from "./render.ts";

type Source = { id: string; title: string };
type Reply = { answer?: string; sources?: Source[]; contact?: boolean; token?: string | null; error?: string };

const ENDPOINT = (import.meta.env.VITE_ASK_ENDPOINT as string | undefined) ?? ASK_ENDPOINT;
const MAX_HISTORY = 3;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const button = (cls: string, text?: string) => {
  const b = el("button", cls, text);
  b.type = "button";
  return b;
};
const post = (body: object, signal?: AbortSignal) =>
  fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    ...(signal && { signal })
  });

/**
 * Where a cited note lives. On the home page a source scrolls to its row or section; on project and
 * blog pages, where those sections don't exist, it links to them instead (project page, post, or home).
 */
function sourceTarget(id: string, l: Lang): { el: Element | null; href: string | null; label: string } {
  const base = import.meta.env.BASE_URL;
  const ui = content.ui as unknown as { sec: Record<string, { tr: string; en: string }> };
  // "project-<slug>", "post-<slug>" or a position ("job-0"; also projects without a slug).
  const ref = id.slice(id.indexOf("-") + 1);
  const at = (slugs: (string | undefined)[]) => (slugs.includes(ref) ? slugs.indexOf(ref) : Number(ref));
  const on = (target: Element | null, label: string, href: string | null) => ({ el: target, href: target ? null : href, label });
  if (id.startsWith("project-")) {
    const idx = at(content.projects.map((x) => x.slug));
    const p = content.projects[idx];
    const page = p?.slug && p.detail ? projectUrl(base, p.slug) : `${base}#work`;
    return on(document.querySelectorAll("[data-bind=projects] > *")[idx] ?? null, p ? p.title[l] : ui.sec.work![l]!, page);
  }
  if (id.startsWith("post-")) {
    const posts = (content.posts ?? []).filter((x) => x.published);
    const p = posts[at(posts.map((x) => x.slug))];
    return on(null, p ? p.title[l] : "Blog", p ? postUrl(base, p.slug) : blogUrl(base));
  }
  if (id.startsWith("job-")) {
    const idx = Number(ref);
    const j = content.experience[idx];
    const org = j ? (typeof j.org === "string" ? j.org : j.org[l]) : "";
    return on(document.querySelectorAll("[data-bind=experience] > *")[idx] ?? null, j ? `${j.title[l]}, ${org}` : ui.sec.experience![l]!, `${base}#experience`);
  }
  const map: Record<string, [section: string, label: string, inner?: string]> = {
    timeline: ["experience", ui.sec.experience![l]!],
    profile: ["about", ui.sec.about![l]!],
    about: ["about", ui.sec.about![l]!],
    interests: ["about", ui.sec.about![l]!],
    skills: ["skills", ui.sec.skills![l]!, "[data-bind=skills]"],
    education: ["skills", ui.sec.certificates![l]!, "[data-bind=certificates]"]
  };
  const [s, label, inner] = map[id] ?? ["about", content.profile.name];
  return on((inner && document.querySelector(inner)) || document.getElementById(s), label, `${base}#${s}`);
}

export function initAsk(getLang: () => Lang): void {
  /* ── one request, one answer ── */

  function jumpTo(target: Element | null): void {
    if (!target) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tall = target.getBoundingClientRect().height > innerHeight * 0.7;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: tall ? "start" : "center" });
    target.classList.remove("ask-flash");
    void (target as HTMLElement).offsetWidth; // restart the animation
    target.classList.add("ask-flash");
    setTimeout(() => target.classList.remove("ask-flash"), 2200);
  }

  function sourcesRow(sources: Source[], l: Lang): HTMLElement {
    const row = el("p", "answer__src");
    row.append(el("span", undefined, `${T.sources[l]}:`));
    const seen = new Set<string>();
    for (const s of sources) {
      const { el: target, href, label } = sourceTarget(s.id, l);
      if (seen.has(label)) continue; // several notes can live in the same section
      seen.add(label);
      if (href) {
        const a = el("a", undefined, label);
        a.href = href;
        row.append(a);
      } else {
        const b = button("", label);
        b.addEventListener("click", () => jumpTo(target));
        row.append(b);
      }
    }
    return row;
  }

  function contactRow(l: Lang): HTMLElement {
    const row = el("p", "answer__contact");
    const p = content.profile;
    const cv = el("a", undefined, T.cv[l]);
    cv.href = publicUrl(p.cvUrl);
    cv.setAttribute("download", "");
    const mail = el("a", undefined, T.email[l]);
    mail.href = `mailto:${p.email}`;
    const li = el("a", undefined, "LinkedIn");
    li.href = p.linkedin;
    li.target = "_blank";
    li.rel = "noopener";
    row.append(cv, mail, li);
    return row;
  }

  function toolsRow(answer: string, token: string | null | undefined, l: Lang): HTMLElement {
    const row = el("div", "answer__tools");
    const copy = button("", T.copy[l]);
    copy.addEventListener("click", () => {
      void navigator.clipboard?.writeText(answer).then(() => {
        copy.textContent = T.copied[l];
        setTimeout(() => (copy.textContent = T.copy[l]), 1500);
      });
    });
    row.append(copy);
    if (token) {
      const status = el("span");
      status.setAttribute("role", "status");
      const vote = (v: 1 | -1) => {
        up.disabled = down.disabled = true;
        (v === 1 ? up : down).classList.add("is-on");
        status.textContent = T.thanks[l];
        void post({ token, vote: v }).catch(() => undefined);
      };
      const up = button("", T.helpful[l]);
      const down = button("", T.notHelpful[l]);
      up.addEventListener("click", () => vote(1));
      down.addEventListener("click", () => vote(-1));
      row.append(up, down, status);
    }
    return row;
  }

  /** Asks and fills `box` with the answer (or a readable error). Returns true if there was an answer. */
  async function answerInto(box: HTMLElement, q: string, history: string[]): Promise<boolean> {
    const l = getLang();
    box.setAttribute("aria-busy", "true");
    box.replaceChildren(el("p", "answer__wait", T.thinking[l]));
    try {
      const res = await post({ q, lang: l, history }, AbortSignal.timeout(45_000));
      const body = (await res.json()) as Reply;
      if (!res.ok || !body.answer) {
        const key: ErrorKey = body.error && body.error in T.errors ? (body.error as ErrorKey) : "server";
        box.replaceChildren(el("p", "answer__err", T.errors[key][l]));
        if (key === "limit") box.append(contactRow(l));
        return false;
      }
      box.replaceChildren(...body.answer.split(/\n{2,}/).map((para) => el("p", undefined, para)));
      if (body.contact) box.append(contactRow(l));
      if (body.sources?.length) box.append(sourcesRow(body.sources, l));
      box.append(toolsRow(body.answer, body.token, l));
      return true;
    } catch {
      box.replaceChildren(el("p", "answer__err", T.errors.server[l]));
      return false;
    } finally {
      box.removeAttribute("aria-busy");
    }
  }

  /* ── the conversation ── */

  const slot = document.querySelector<HTMLElement>("main:not([data-page-main]) [data-ask-slot]");
  let chat = slot?.querySelector<HTMLElement>("[data-chat]") ?? null;
  if (!chat) {
    const holder = el("div");
    holder.innerHTML = chatMarkup(getLang());
    chat = holder.querySelector<HTMLElement>("[data-chat]")!;
  }
  const $ = <E extends HTMLElement>(sel: string) => chat.querySelector<E>(sel)!;
  const form = $<HTMLFormElement>("form");
  const input = $<HTMLInputElement>("input");
  const send = $<HTMLButtonElement>("[type=submit]");
  const tries = $(".chat__try");
  const log = $(".chat__log");
  const howBtn = $(".chat__how-btn");
  const how = $(".chat__how");
  const reset = $(".chat__reset");

  let history: string[] = [];
  let busy = false;
  const hasMouse = () => matchMedia("(hover: hover)").matches;
  let round = 0; // "New chat" starts a new round; a late answer from the old one is dropped

  async function ask(raw: string): Promise<void> {
    const q = raw.trim();
    if (busy || q.length < 3) return;
    busy = true;
    send.disabled = true;
    input.value = "";
    tries.hidden = true;
    log.hidden = false;
    reset.hidden = false;
    const mine = round;
    if (!hasMouse()) input.blur(); // puts the phone keyboard away, so the answer has room

    const question = el("p", "chat__q", q);
    const box = el("div", "answer");
    log.append(question, box);
    log.scrollTop = log.scrollHeight;
    const ok = await answerInto(box, q, history);
    busy = false;
    send.disabled = false;
    if (mine !== round) return;
    if (ok) history = [...history, q].slice(-MAX_HISTORY);
    else if (!input.value) input.value = q; // so trying again doesn't mean typing it again
    // Show the answer from its question on, inside the log only: the page itself never jumps.
    log.scrollTop = question.offsetTop - log.offsetTop;
    if (hasMouse()) input.focus({ preventScroll: true }); // on phones this would reopen the keyboard
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void ask(input.value);
  });
  tries.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("[data-suggest]");
    if (b) void ask(b.textContent ?? "");
  });
  howBtn.addEventListener("click", () => {
    how.hidden = !how.hidden;
    howBtn.setAttribute("aria-expanded", String(!how.hidden));
  });
  reset.addEventListener("click", () => {
    round++;
    history = [];
    log.replaceChildren();
    log.hidden = true;
    tries.hidden = false;
    reset.hidden = true;
    input.focus({ preventScroll: true });
  });

  /* ── the panel ── */

  const openBtn = document.querySelector<HTMLButtonElement>("[data-ask-open]")!;
  const panel = el("section", "panel");
  panel.id = "ask-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "ask-title");
  const title = el("h2", "panel__title");
  title.tabIndex = -1;
  title.id = "ask-title";
  const close = button("panel__close");
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>';
  const head = el("div", "panel__head");
  head.append(title, close);
  panel.append(head);
  document.body.append(panel);
  openBtn.setAttribute("aria-expanded", "false");
  openBtn.setAttribute("aria-controls", panel.id);

  // Phone keyboards cover the page without changing its height; only the visual viewport knows what is left.
  const fit = () => panel.style.setProperty("--seen", `${Math.round(window.visualViewport?.height ?? innerHeight)}px`);
  window.visualViewport?.addEventListener("resize", () => {
    if (panel.hidden) return;
    fit();
    // Keep the box in sight on the smallest screens, where even the shortened answer doesn't leave room for it.
    const below = form.getBoundingClientRect().bottom + 12 - panel.getBoundingClientRect().bottom;
    if (document.activeElement === input && below > 0) panel.scrollTop += below;
  });

  function toggle(open: boolean, returnFocus = true): void {
    if (open === !panel.hidden) return;
    if (open) {
      if (slot) slot.style.minHeight = `${slot.offsetHeight}px`; // keep the page still while the chat is away
      panel.append(chat!);
    } else if (slot) {
      slot.append(chat!);
      slot.style.minHeight = "";
    }
    panel.hidden = !open;
    openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      fit();
      // On a phone the keyboard waits until the visitor taps the box: first they see what they opened.
      (hasMouse() ? input : title).focus({ preventScroll: true });
      log.scrollTop = log.scrollHeight;
    } else if (returnFocus) openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  // Esc closes the panel wherever focus is (after a source jump it may be on the page).
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      e.preventDefault();
      toggle(false);
    }
  });
  panel.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = [...panel.querySelectorAll<HTMLElement>("button, input, a[href]")].filter(
      (x) => !x.closest("[hidden]") && !(x as HTMLButtonElement).disabled
    );
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  });

  // The top bar's button appears once the box in the first screen is out of view.
  if (slot) {
    const update = () => {
      const away = slot.getBoundingClientRect().bottom < 64;
      document.documentElement.toggleAttribute("data-ask-away", away);
      if (!away && !panel.hidden) {
        const inside = panel.contains(document.activeElement);
        toggle(false, false);
        if (inside) input.focus({ preventScroll: true });
      }
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  } else {
    document.documentElement.setAttribute("data-ask-away", "");
  }

  /* ── project questions: answered in place, asked once ── */

  document.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-q]");
    const box = btn?.nextElementSibling as HTMLElement | null | undefined;
    if (!btn || !box || box.hasAttribute("aria-busy")) return;
    const open = box.hidden;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (!open || btn.dataset.done) return;
    const inner = el("div", "answer");
    box.replaceChildren(inner);
    box.setAttribute("aria-busy", "true");
    void answerInto(inner, btn.dataset.q!, []).then((ok) => {
      box.removeAttribute("aria-busy");
      if (ok) btn.dataset.done = ""; // after an error the next click tries again
    });
  });

  /* ── language ── */

  function label(): void {
    const l = getLang();
    chat!.querySelectorAll<HTMLElement>("[data-t]").forEach((x) => {
      x.textContent = (T[x.dataset.t as "title" | "send" | "notice" | "how" | "reset"] as Record<Lang, string>)[l];
    });
    input.placeholder = T.placeholder[l];
    tries.innerHTML = suggestionButtons(l);
    how.innerHTML = howParagraphs(l);
    title.textContent = T.title[l];
    close.setAttribute("aria-label", T.close[l]);
  }
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}
