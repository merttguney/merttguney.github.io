import { render, getLang, t } from "./render.js";
import { initConv, initRrf } from "./lab.js";
import { ui } from "./content.js";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode */
    }
  }
};

/* ── language ── */
const initialLang = store.get("mg-lang") ?? "tr";
render(initialLang === "en" ? "en" : "tr");
const refreshConv = initConv();
const refreshRrf = initRrf();

document.querySelectorAll("[data-lang-btn]").forEach((b) =>
  b.addEventListener("click", () => {
    const l = b.dataset.langBtn;
    if (l === getLang()) return;
    store.set("mg-lang", l);
    render(l);
    refreshConv();
    refreshRrf();
    observeReveals(true);
  })
);

/* ── theme ── */
document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  store.set("mg-theme", next);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0b0d10" : "#f4f5f7");
});

/* ── reveal on scroll ── */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
);
function observeReveals(instant = false) {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    if (instant && el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
    else io.observe(el);
  });
}
if (reduced) document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
else observeReveals();

/* ── nav: active link, mobile menu ── */
const nav = document.querySelector("[data-nav]");
const links = [...document.querySelectorAll(".side__nav a")];
const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    }),
  { rootMargin: "-30% 0px -60% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

const menuBtn = document.querySelector("[data-menu-toggle]");
menuBtn?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
links.forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
  })
);

/* ── copy email ── */
document.querySelector("[data-copy-mail]")?.addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const mail = document.querySelector('[data-bind="mail"]').getAttribute("href").replace("mailto:", "");
  try {
    await navigator.clipboard.writeText(mail);
  } catch {
    /* clipboard blocked */
  }
  const span = btn.querySelector("span");
  span.textContent = t(ui.copied);
  btn.classList.add("is-done");
  setTimeout(() => {
    span.textContent = t(ui.copy);
    btn.classList.remove("is-done");
  }, 1600);
});

document.querySelector("[data-year]").textContent = String(new Date().getFullYear());

