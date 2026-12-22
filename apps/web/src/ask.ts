/**
 * "Ask about Mert" widget. Talks to the `ask` Neon Function, which answers from this site's
 * content only. Nothing is fetched until the visitor asks; answers are rendered as text, never HTML.
 *
 * What it adds on top of a plain chat box, each for a reason:
 * - sources jump to the matching part of the page, so every claim can be checked in one click;
 * - a "how it works" panel and an AI notice (EU AI Act Art. 50 transparency, free-tier data use);
 * - contact actions (CV, email, LinkedIn) when the answer is about hiring or is not on the site;
 * - follow-up questions (the last 3 questions go along), copy, thumbs up/down;
 * - dialog semantics: Esc closes, focus is kept inside while open and returned on close.
 */
import { content } from "./content/content.ts";
import { ASK_ENDPOINT } from "./endpoint.ts";
import { publicUrl } from "./render.ts";
import { blogUrl, postUrl, projectUrl } from "./pages.ts";

type Lang = "tr" | "en";
type Source = { id: string; title: string };
type Reply = { answer?: string; sources?: Source[]; contact?: boolean; token?: string | null; error?: string };

const ENDPOINT = (import.meta.env.VITE_ASK_ENDPOINT as string | undefined) ?? ASK_ENDPOINT;
const MAX_HISTORY = 3;

const T = {
  open: { tr: "Bana sor", en: "Ask me" },
  title: { tr: "Mert hakkında sor", en: "Ask about Mert" },
  intro: {
    tr: "Bu sitedeki bilgilerden cevap veren bir yapay zekâ asistanı. Her cevabın kaynağına tıklayıp doğrulayabilirsin.",
    en: "An AI assistant that answers from this site only. Click a source under any answer to check it."
  },
  placeholder: { tr: "Mert hakkında bir soru sor…", en: "Ask a question about Mert…" },
  send: { tr: "Sor", en: "Ask" },
  close: { tr: "Kapat", en: "Close" },
  reset: { tr: "Yeni sohbet", en: "New chat" },
  thinking: { tr: "Cevap hazırlanıyor…", en: "Preparing an answer…" },
  sources: { tr: "Kaynak", en: "Source" },
  copy: { tr: "Kopyala", en: "Copy" },
  copied: { tr: "Kopyalandı", en: "Copied" },
  helpful: { tr: "Faydalı", en: "Helpful" },
  notHelpful: { tr: "Faydalı değil", en: "Not helpful" },
  thanks: { tr: "Teşekkürler", en: "Thanks" },
  cv: { tr: "CV'yi indir", en: "Download CV" },
  email: { tr: "E-posta", en: "Email" },
  how: { tr: "Nasıl çalışıyor?", en: "How does this work?" },
  notice: {
    tr: "Yapay zekâ cevaplarıdır, hata yapabilir. Sorular Google Gemini ile işlenir; e-posta ve telefon numaraları silinerek 90 gün saklanır. Kişisel bilgi yazma.",
    en: "AI-generated answers can be wrong. Questions are processed by Google Gemini and kept for 90 days with emails and phone numbers removed; please don't share personal data."
  },
  howBody: {
    tr: [
      "Model: Google Gemini 3.1 Flash-Lite. Her soruda bu sitenin tüm içeriği (yaklaşık 4 bin token) bağlam olarak gönderilir; içerik bu kadar küçükken parça seçmekten daha eksiksiz cevap verir.",
      "Sadece sitedeki bilgilerle cevaplar; bilmediğini uydurmaz, Mert'e yönlendirir. Kullandığı bölümleri kaynak olarak gösterir.",
      "Altyapı: Neon Functions + Postgres. Aynı sorular önbellekten gelir; kişi başı ve günlük limitler ücretsiz kotayı korur. İçerik admin panelinden değişince asistan da otomatik güncellenir.",
      "Gizlilik: IP adresi saklanmaz. Sorular e-posta ve telefon numaraları silinerek 90 gün tutulur. Ücretsiz katmanda Google soruları ürünlerini geliştirmek için kullanabilir."
    ],
    en: [
      "Model: Google Gemini 3.1 Flash-Lite. Every question is sent with this site's entire content (about 4k tokens) as context; at this size that is more complete than retrieving a few chunks.",
      "It answers only from the site; when something isn't there it says so and points you to Mert. The sections it used are shown as sources.",
      "Stack: Neon Functions + Postgres. Repeated questions are served from a cache, and per-visitor and daily limits protect the free quota. When the content changes in the admin panel, the assistant follows automatically.",
      "Privacy: IP addresses are not stored. Questions are kept for 90 days with emails and phone numbers removed. On the free tier, Google may use them to improve its products."
    ]
  },
  suggestions: {
    tr: ["Şu an ne yapıyor, en son nerede staj yaptı?", "Hangi pozisyonlara müsait?", "En güçlü yapay zekâ projesi hangisi?"],
    en: ["What is Mert doing right now?", "What kind of roles is he open to?", "What is his strongest AI project?"]
  },
  errors: {
    not_configured: { tr: "Asistan şu an kapalı.", en: "The assistant is offline right now." },
    limit: {
      tr: "Bugünlük soru sınırına ulaşıldı. Sorunu doğrudan Mert'e e-postayla iletebilirsin.",
      en: "Today's question limit is reached. You can email your question to Mert directly."
    },
    length: { tr: "Soru 3–300 karakter olmalı.", en: "Questions must be 3–300 characters." },
    blocked: { tr: "Bu soruya cevap veremiyorum. Başka bir şekilde sorar mısın?", en: "I can't answer that one. Could you rephrase it?" },
    server: { tr: "Bir şeyler ters gitti, birazdan tekrar dene.", en: "Something went wrong, try again shortly." }
  }
} as const;
type ErrorKey = keyof typeof T.errors;

/** Where each source id lives on the page, and how it is labelled in the visitor's language. */
/**
 * Where a cited note lives. On the home page a source scrolls to its card or section; on project and
 * blog pages, where those sections don't exist, it links to them instead (project page, post, or home).
 */
function sourceTarget(id: string, l: Lang): { el: Element | null; href: string | null; label: string } {
  const base = import.meta.env.BASE_URL;
  const ui = content.ui as unknown as { sec: Record<string, { tr: string; en: string }> };
  // "project-<slug>", "post-<slug>" or a position ("job-0"; also projects without a slug).
  const ref = id.slice(id.indexOf("-") + 1);
  const at = (slugs: (string | undefined)[]) => (slugs.includes(ref) ? slugs.indexOf(ref) : Number(ref));
  const on = (el: Element | null, label: string, href: string | null) => ({ el, href: el ? null : href, label });
  if (id.startsWith("project-")) {
    const idx = at(content.projects.map((x) => x.slug));
    const p = content.projects[idx];
    const page = p?.slug && p.detail ? projectUrl(base, p.slug) : `${base}#work`;
    return on(document.querySelectorAll("[data-bind=projects] > *")[idx] ?? null, p ? p.title[l] : ui.sec.work![l], page);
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
    return on(document.querySelectorAll("[data-bind=experience] > *")[idx] ?? null, j ? `${j.title[l]} · ${org}` : ui.sec.experience![l], `${base}#experience`);
  }
  const map: Record<string, [section: string, label: string, inner?: string]> = {
    timeline: ["experience", ui.sec.experience![l]],
    profile: ["top", content.profile.name],
    about: ["about", ui.sec.about![l]],
    interests: ["interests", ui.sec.interests![l]],
    skills: ["skills", ui.sec.skills![l], "[data-bind=skills]"],
    education: ["skills", ui.sec.education![l], "[data-bind=education]"]
  };
  const [s, label, inner] = map[id] ?? ["top", content.profile.name];
  const el = (inner && document.querySelector(inner)?.closest(".tile")) || document.getElementById(s);
  return on(el, label, `${base}#${s}`);
}

export function initAsk(getLang: () => Lang): void {
  const L = () => getLang();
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

  const fab = button("ask-fab");
  fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-controls", "ask-panel");

  const panel = el("section", "ask-panel");
  panel.id = "ask-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "ask-title");

  const head = el("header", "ask-head");
  const title = el("h2", "ask-title");
  title.id = "ask-title";
  const tools = el("div", "ask-tools");
  const reset = button("ask-link");
  reset.hidden = true;
  const close = button("ask-close", "×");
  tools.append(reset, close);
  head.append(title, tools);

  const intro = el("p", "ask-intro");
  const log = el("div", "ask-log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  const chips = el("div", "ask-chips");

  const form = el("form", "ask-form");
  const input = el("input", "ask-input");
  input.type = "text";
  input.maxLength = 300;
  input.minLength = 3;
  input.required = true;
  input.autocomplete = "off";
  input.enterKeyHint = "send";
  const send = el("button", "btn btn--accent btn--sm");
  send.type = "submit";
  form.append(input, send);

  const foot = el("div", "ask-foot");
  const notice = el("p", "ask-notice");
  const howBtn = button("ask-link");
  howBtn.setAttribute("aria-expanded", "false");
  howBtn.setAttribute("aria-controls", "ask-how");
  const how = el("div", "ask-how");
  how.id = "ask-how";
  how.hidden = true;
  foot.append(notice, howBtn);

  panel.append(head, intro, log, chips, form, foot, how);
  document.body.append(fab, panel);

  let history: string[] = [];

  function label(): void {
    const l = L();
    fab.textContent = T.open[l];
    title.textContent = T.title[l];
    intro.textContent = T.intro[l];
    input.placeholder = T.placeholder[l];
    input.setAttribute("aria-label", T.placeholder[l]);
    send.textContent = T.send[l];
    close.setAttribute("aria-label", T.close[l]);
    reset.textContent = T.reset[l];
    notice.textContent = T.notice[l];
    howBtn.textContent = T.how[l];
    how.replaceChildren(...T.howBody[l].map((p) => el("p", undefined, p)));
    chips.replaceChildren(
      ...T.suggestions[l].map((s) => {
        const b = button("ask-chip", s);
        b.addEventListener("click", () => void ask(s));
        return b;
      })
    );
  }
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ── open / close, focus ── */

  const toggle = (open: boolean) => {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else fab.focus();
  };
  fab.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  howBtn.addEventListener("click", () => {
    how.hidden = !how.hidden;
    howBtn.setAttribute("aria-expanded", String(!how.hidden));
    if (!how.hidden) how.scrollIntoView({ block: "nearest" });
  });
  reset.addEventListener("click", () => {
    history = [];
    log.replaceChildren();
    chips.hidden = false;
    reset.hidden = true;
    input.focus();
  });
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void ask(input.value);
  });

  /* ── answer pieces ── */

  function jumpTo(target: Element | null): void {
    if (!target) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
    target.classList.remove("ask-flash");
    void (target as HTMLElement).offsetWidth; // restart the animation
    target.classList.add("ask-flash");
    setTimeout(() => target.classList.remove("ask-flash"), 2200);
  }

  function sourcesRow(sources: Source[], l: Lang): HTMLElement {
    const row = el("div", "ask-src");
    row.append(el("span", undefined, `${T.sources[l]}:`));
    for (const s of sources) {
      const { el: target, href, label: text } = sourceTarget(s.id, l);
      if (href) {
        const a = el("a", "ask-src__item", `${text} →`);
        a.href = href;
        row.append(a);
        continue;
      }
      const b = button("ask-src__item", text);
      b.addEventListener("click", () => jumpTo(target));
      row.append(b);
    }
    return row;
  }

  function contactRow(l: Lang): HTMLElement {
    const row = el("div", "ask-actions");
    const p = content.profile;
    const cv = el("a", "ask-action", T.cv[l]);
    cv.href = publicUrl(p.cvUrl);
    cv.setAttribute("download", "");
    const mail = el("a", "ask-action", T.email[l]);
    mail.href = `mailto:${p.email}`;
    const li = el("a", "ask-action", "LinkedIn");
    li.href = p.linkedin;
    li.target = "_blank";
    li.rel = "noopener";
    row.append(cv, mail, li);
    return row;
  }

  function toolsRow(answer: string, token: string | null | undefined, l: Lang): HTMLElement {
    const row = el("div", "ask-meta");
    const copy = button("ask-icon", T.copy[l]);
    copy.addEventListener("click", () => {
      void navigator.clipboard?.writeText(answer).then(() => {
        copy.textContent = T.copied[l];
        setTimeout(() => (copy.textContent = T.copy[l]), 1500);
      });
    });
    row.append(copy);
    if (token) {
      const vote = (v: 1 | -1) => {
        up.disabled = down.disabled = true;
        (v === 1 ? up : down).classList.add("is-on");
        status.textContent = T.thanks[l];
        void fetch(ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token, vote: v })
        }).catch(() => undefined);
      };
      const up = button("ask-icon ask-vote", "▲");
      up.setAttribute("aria-label", T.helpful[l]);
      up.title = T.helpful[l];
      const down = button("ask-icon ask-vote", "▼");
      down.setAttribute("aria-label", T.notHelpful[l]);
      down.title = T.notHelpful[l];
      const status = el("span", "ask-thanks");
      up.addEventListener("click", () => vote(1));
      down.addEventListener("click", () => vote(-1));
      row.append(up, down, status);
    }
    return row;
  }

  /* ── ask ── */

  let busy = false;
  async function ask(raw: string): Promise<void> {
    const q = raw.trim();
    if (busy || q.length < 3) return;
    busy = true;
    send.disabled = true;
    input.value = "";
    chips.hidden = true;
    reset.hidden = false;
    const l = L();

    log.append(el("p", "ask-q", q));
    const a = el("div", "ask-a");
    a.setAttribute("aria-busy", "true");
    a.append(el("p", "ask-wait", T.thinking[l]));
    log.append(a);
    log.scrollTop = log.scrollHeight;

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q, lang: l, history }),
        signal: AbortSignal.timeout(45_000)
      });
      const body = (await res.json()) as Reply;
      a.replaceChildren();
      if (!res.ok || !body.answer) {
        const key: ErrorKey = body.error && body.error in T.errors ? (body.error as ErrorKey) : "server";
        a.append(el("p", "ask-err", T.errors[key][l]));
        if (key === "limit") a.append(contactRow(l));
      } else {
        for (const para of body.answer.split(/\n{2,}/)) a.append(el("p", undefined, para));
        if (body.contact) a.append(contactRow(l));
        if (body.sources?.length) a.append(sourcesRow(body.sources, l));
        a.append(toolsRow(body.answer, body.token, l));
        history = [...history, q].slice(-MAX_HISTORY);
      }
    } catch {
      a.replaceChildren(el("p", "ask-err", T.errors.server[l]));
    } finally {
      a.removeAttribute("aria-busy");
      busy = false;
      send.disabled = false;
      a.scrollIntoView({ block: "nearest" });
      input.focus();
    }
  }
}
