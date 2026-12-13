import * as C from "./content.js";

let lang = "tr";

/** { tr, en } → string for current language; plain strings pass through. */
export const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.tr : v);

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const $ = (sel) => document.querySelector(sel);
const bind = (key, html) => {
  const el = document.querySelector(`[data-bind="${key}"]`);
  if (el) el.innerHTML = html;
  return el;
};

function lookup(path) {
  return path.split(".").reduce((o, k) => (o ? o[k] : undefined), C.ui);
}

function publicUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.BASE_URL ?? "/";
  return base + url.replace(/^\//, "");
}

const ICONS = {
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M4 12.5 9 17.5 20 6.5"/>',
  quote: '<path d="M7 7h4v4H7zM7 11c0 3-1 5-3 6M15 7h4v4h-4zM15 11c0 3-1 5-3 6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] ?? ""}</svg>`;

function heading([a, b]) {
  return `${esc(a)} <em class="serif">${esc(b)}</em>`;
}

export function render(nextLang) {
  lang = nextLang;
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = lookup(el.dataset.i18n);
    if (v !== undefined) el.textContent = t(v);
  });
  document.querySelectorAll("[data-heading]").forEach((el) => {
    el.innerHTML = heading(t(C.ui.h[el.dataset.heading]));
  });
  document.querySelectorAll("[data-lang-btn]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang));
  });

  const p = C.profile;
  bind("status", esc(t(p.status)));
  const [h1, h2, h3] = t(p.headline);
  bind("headline", `${esc(h1)} <em class="serif grad">${esc(h2)}</em> ${esc(h3)}`);
  bind("lead", t(p.lead));
  bind(
    "specs",
    p.specs.map((s) => `<div><dt>${esc(t(s.k))}</dt><dd>${esc(t(s.v))}</dd></div>`).join("")
  );

  const items = C.ticker
    .map((x, i) => `<span class="${i % 2 ? "serif" : ""}">${esc(t(x))}</span><i></i>`)
    .join("");
  bind("ticker", items + items);

  bind("portraitCaption", esc(t(C.about.portrait.caption)));
  bind("aboutHeading", esc(t(C.about.heading)));
  bind("aboutBody", C.about.body.map((b) => `<p>${esc(t(b))}</p>`).join(""));
  bind(
    "facts",
    C.about.facts.map((f) => `<li><b>${esc(f.n)}</b><span>${esc(t(f.l))}</span></li>`).join("")
  );

  bind("approachIntro", esc(t(C.approach.intro)));
  bind(
    "steps",
    C.approach.steps
      .map(
        (s, i) =>
          `<li style="--i:${i}"><span class="steps__n">0${i + 1}</span><h3>${esc(t(s.t))}</h3><p>${esc(t(s.d))}</p></li>`
      )
      .join("")
  );
  bind(
    "principles",
    C.approach.principles
      .map(
        (pr) =>
          `<div class="principle"><span class="principle__icon">${icon(pr.icon)}</span><h3>${esc(t(pr.t))}</h3><p>${esc(t(pr.d))}</p></div>`
      )
      .join("")
  );

  bind("featured", C.featured.map(renderFeatured).join(""));
  bind(
    "more",
    C.moreProjects
      .map((m, i) => {
        const n = String(C.featured.length + i + 1).padStart(2, "0");
        const tag = m.link ? "a" : "div";
        const attrs = m.link ? ` href="${m.link}" target="_blank" rel="noopener"` : "";
        return `<${tag} class="more__item"${attrs}><span class="more__n">${n}</span><div><h4>${esc(t(m.title))}${m.link ? ' <span class="arrow">↗</span>' : ""}</h4><p>${esc(t(m.d))}</p></div></${tag}>`;
      })
      .join("")
  );

  bind("experience", C.experience.map(renderJob).join(""));

  bind(
    "skills",
    C.skills
      .map(
        (s) =>
          `<div class="skill"><p class="skill__g">${esc(t(s.g))}</p><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`
      )
      .join("")
  );
  bind(
    "education",
    C.education
      .map((e) => `<li><span>${esc(e.period)}</span><div><b>${esc(t(e.t))}</b><small>${esc(t(e.o))}</small></div></li>`)
      .join("")
  );
  const hl = C.highlight;
  bind("highlight", `<span>${esc(t(hl.tag))}</span><b>${esc(t(hl.t))}</b><small>${esc(t(hl.o))}</small>`);

  const mail = bind("mail", `${esc(p.email)}<span aria-hidden="true">→</span>`);
  if (mail) mail.href = `mailto:${p.email}`;
  const li = $('[data-bind="linkedin"]');
  if (li) li.href = p.linkedin;
  const gh = $('[data-bind="github"]');
  if (gh) gh.href = p.github;
  document.querySelectorAll("[data-cv-link]").forEach((a) => (a.href = publicUrl(p.cvUrl)));
}

function renderFeatured(f, i) {
  const n = String(i + 1).padStart(2, "0");
  const flip = i % 2 === 1 ? " card--flip" : "";
  const link = f.link
    ? `<a class="card__link" href="${f.link}" target="_blank" rel="noopener">${esc(t(C.ui.repo))} <span>↗</span></a>`
    : "";
  return `
  <article class="card reveal${flip}">
    <div class="card__body">
      <div class="card__top"><span class="card__tag">${esc(t(f.tag))}</span><span class="card__n">${n}</span></div>
      <h3 class="card__title">${esc(t(f.title))}</h3>
      <p class="card__desc">${esc(t(f.desc))}</p>
      <ul class="card__bullets">${f.bullets.map((b) => `<li>${t(b)}</li>`).join("")}</ul>
      <div class="card__foot">
        <ul class="tags">${f.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        ${link}
      </div>
    </div>
    <div class="card__visual">
      <p class="flow__label">${esc(t(C.ui.flow))}</p>
      <ol class="flow">
        ${f.pipeline
          .map(
            (s, j) =>
              `<li class="flow__step${s.warn ? " is-warn" : ""}" style="--j:${j}"><span class="flow__n">0${j + 1}</span><span class="flow__s">${esc(t(s.s))}</span><span class="flow__m">${esc(s.m)}</span></li>`
          )
          .join("")}
      </ol>
    </div>
  </article>`;
}

function renderJob(j) {
  const bullets = j.bullets
    ? `<ul>${j.bullets.map((b) => `<li>${esc(t(b))}</li>`).join("")}</ul>`
    : "";
  const badge = j.current ? `<span class="badge">${esc(t(C.ui.current))}</span>` : "";
  return `
  <li class="job reveal${j.current ? " is-current" : ""}">
    <div class="job__when"><span>${esc(t(j.period))}</span>${badge}</div>
    <div class="job__dot" aria-hidden="true"></div>
    <div class="job__body">
      <h3>${esc(t(j.title))}</h3>
      <p class="job__org">${esc(t(j.org))}</p>
      <p>${esc(t(j.d))}</p>
      ${bullets}
    </div>
  </li>`;
}

export const getLang = () => lang;
