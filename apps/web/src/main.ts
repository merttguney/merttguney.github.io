import { render, getLang, labelThemeToggle, uiString, type Lang } from "./render.ts";
import { initAsk } from "./ask.ts";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get: (k: string): string | null => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string): void => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode */
    }
  }
};

/* ── smooth state changes (View Transitions, falls back to an instant swap) ── */
function transition(update: () => void, kind: "theme" | "lang"): void {
  if (reduced || !document.startViewTransition) {
    update();
    return;
  }
  root.dataset.vt = kind;
  const vt = document.startViewTransition(update);
  void vt.finished.finally(() => delete root.dataset.vt);
}

/* ── rows below the first screen settle in as they are reached ── */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
);
function observeReveals(): void {
  document.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((el) => {
    if (reduced || el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
    else io.observe(el);
  });
}

/* ── language ── */
render(store.get("mg-lang") === "en" ? "en" : "tr");
delete root.dataset.pending; // set by the head script for English readers (the HTML is in Turkish)
observeReveals();

document.querySelectorAll<HTMLElement>("[data-lang-btn]").forEach((b) =>
  b.addEventListener("click", () => {
    const l = b.dataset.langBtn as Lang;
    if (l === getLang()) return;
    store.set("mg-lang", l);
    transition(() => {
      render(l);
      observeReveals();
    }, "lang");
  })
);

/* ── theme: circular reveal from the toggle ── */
document.querySelector<HTMLElement>("[data-theme-toggle]")?.addEventListener("click", (e) => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
  root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
  transition(() => {
    root.dataset.theme = next;
    store.set("mg-theme", next);
    labelThemeToggle();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#12151b" : "#f6f7f8");
  }, "theme");
});

/* ── nav: scrolled state, active link, phone menu ── */
const nav = document.querySelector<HTMLElement>("[data-nav]")!;
const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// The bar shows the name only once the big one has scrolled away (project pages always show it).
const bigName = document.querySelector('[data-bind="name"]');
if (bigName)
  new IntersectionObserver(([e]) => root.toggleAttribute("data-name-away", !e!.isIntersecting), { rootMargin: "-72px 0px 0px" }).observe(bigName);

const links = [...document.querySelectorAll<HTMLAnchorElement>(".nav__links a")];
const setActive = (id: string | null) =>
  links.forEach((a) => {
    if (id && a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id === "skills" ? "about" : e.target.id)),
  { rootMargin: "-40% 0px -55% 0px" }
);
document.querySelectorAll("main > section[id]").forEach((s) => spy.observe(s));

const menuBtn = document.querySelector<HTMLButtonElement>("[data-menu-toggle]")!;
const setMenu = (open: boolean) => {
  nav.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
};
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
document.addEventListener("click", (e) => {
  if (!nav.classList.contains("is-open") || menuBtn.contains(e.target as Node)) return;
  const inMenu = (e.target as HTMLElement).closest(".nav__links");
  if (!inMenu || (e.target as HTMLElement).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !nav.classList.contains("is-open")) return;
  setMenu(false);
  menuBtn.focus();
});

/* ── copy email ── */
document.querySelector<HTMLButtonElement>("[data-copy-mail]")?.addEventListener("click", async (e) => {
  const span = (e.currentTarget as HTMLElement).querySelector("span")!;
  const mail = document.querySelector('[data-bind="mail"]')?.textContent ?? "";
  try {
    await navigator.clipboard.writeText(mail);
  } catch {
    return; // blocked: don't claim it was copied; the address is there to select
  }
  span.textContent = uiString("copied");
  setTimeout(() => (span.textContent = uiString("copy")), 1600);
});

document.querySelector("[data-year]")!.textContent = String(new Date().getFullYear());
initAsk(getLang);
