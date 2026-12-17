/**
 * "Ask about me" widget. Talks to the `ask` Neon Function (RAG over this site's content).
 * Nothing is fetched until the visitor asks; answers are rendered as text, never as HTML.
 */
type Lang = "tr" | "en";

const ENDPOINT = "https://br-weathered-wave-bhaxpk2a-ask.compute.c-10.eu-central-1.aws.neon.tech/";

const T = {
  open: { tr: "Bana sor", en: "Ask me" },
  title: { tr: "Mert hakkında sor", en: "Ask about Mert" },
  intro: {
    tr: "Bu sitedeki içerikten cevap veren küçük bir RAG asistanı (Gemini + pgvector).",
    en: "A small RAG assistant that answers from this site's content (Gemini + pgvector)."
  },
  placeholder: { tr: "Örn. Hangi projelerde RAG kullandı?", en: "e.g. Which projects used RAG?" },
  send: { tr: "Sor", en: "Ask" },
  close: { tr: "Kapat", en: "Close" },
  thinking: { tr: "Düşünüyor…", en: "Thinking…" },
  sources: { tr: "Kaynaklar", en: "Sources" },
  suggestions: {
    tr: ["Hangi projelerde RAG kullandı?", "Şu an nerede çalışıyor?", "Hangi teknolojileri biliyor?"],
    en: ["Which projects used RAG?", "Where is he working now?", "What is his tech stack?"]
  },
  errors: {
    not_configured: { tr: "Asistan çok yakında açılıyor.", en: "The assistant is coming very soon." },
    limit: {
      tr: "Bugünlük soru sınırına ulaşıldı. Yarın tekrar dene ya da e-posta at.",
      en: "Today's question limit is reached. Try again tomorrow or send an email."
    },
    length: { tr: "Soru 3–300 karakter olmalı.", en: "Questions must be 3–300 characters." },
    server: { tr: "Bir şeyler ters gitti, birazdan tekrar dene.", en: "Something went wrong, try again shortly." }
  }
} as const;

type ErrorKey = keyof typeof T.errors;

export function initAsk(getLang: () => Lang): void {
  const L = () => getLang();
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  const fab = el("button", "ask-fab");
  fab.type = "button";
  fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-controls", "ask-panel");

  const panel = el("section", "ask-panel");
  panel.id = "ask-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "ask-title");

  const head = el("header", "ask-head");
  const title = el("h2", "ask-title");
  title.id = "ask-title";
  const close = el("button", "ask-close", "×");
  close.type = "button";
  head.append(title, close);

  const intro = el("p", "ask-intro");
  const log = el("div", "ask-log");
  log.setAttribute("aria-live", "polite");
  const chips = el("div", "ask-chips");

  const form = el("form", "ask-form");
  const input = el("input", "ask-input");
  input.type = "text";
  input.maxLength = 300;
  input.required = true;
  input.autocomplete = "off";
  const send = el("button", "btn btn--accent btn--sm");
  send.type = "submit";
  form.append(input, send);

  panel.append(head, intro, log, chips, form);
  document.body.append(fab, panel);

  function label(): void {
    const l = L();
    fab.textContent = T.open[l];
    title.textContent = T.title[l];
    intro.textContent = T.intro[l];
    input.placeholder = T.placeholder[l];
    input.setAttribute("aria-label", T.placeholder[l]);
    send.textContent = T.send[l];
    close.setAttribute("aria-label", T.close[l]);
    chips.replaceChildren(
      ...T.suggestions[l].map((s) => {
        const b = el("button", "ask-chip", s);
        b.type = "button";
        b.addEventListener("click", () => void ask(s));
        return b;
      })
    );
  }
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  const toggle = (open: boolean) => {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else fab.focus();
  };
  fab.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggle(false);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void ask(input.value);
  });

  let busy = false;
  async function ask(raw: string): Promise<void> {
    const q = raw.trim();
    if (busy || q.length < 3) return;
    busy = true;
    send.disabled = true;
    input.value = "";
    chips.hidden = true;
    const l = L();

    log.append(el("p", "ask-q", q));
    const a = el("div", "ask-a");
    a.append(el("p", "ask-wait", T.thinking[l]));
    log.append(a);
    log.scrollTop = log.scrollHeight;

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q, lang: l }),
        signal: AbortSignal.timeout(45_000)
      });
      const body = (await res.json()) as { answer?: string; sources?: string[]; error?: string };
      a.replaceChildren();
      if (!res.ok || !body.answer) {
        const key: ErrorKey = body.error && body.error in T.errors ? (body.error as ErrorKey) : "server";
        a.append(el("p", "ask-err", T.errors[key][l]));
      } else {
        for (const para of body.answer.split(/\n{2,}/)) a.append(el("p", undefined, para));
        if (body.sources?.length) a.append(el("p", "ask-src", `${T.sources[l]}: ${body.sources.join(" · ")}`));
      }
    } catch {
      a.replaceChildren(el("p", "ask-err", T.errors.server[l]));
    } finally {
      busy = false;
      send.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  }
}
