import { render, getLang, t } from "./render.js";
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

/* ── smooth state changes (View Transitions, falls back to an instant swap) ── */
function transition(update, kind) {
  if (reduced || !document.startViewTransition) return update();
  root.dataset.vt = kind;
  const vt = document.startViewTransition(update);
  vt.finished.finally(() => delete root.dataset.vt);
  return vt;
}

/* ── reveal on scroll ── */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
);
function observeReveals() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    if (reduced || el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
    else io.observe(el);
  });
}

/* ── language ── */
render(store.get("mg-lang") === "en" ? "en" : "tr");
observeReveals();
bindSpotlight();

document.querySelectorAll("[data-lang-btn]").forEach((b) =>
  b.addEventListener("click", () => {
    const l = b.dataset.langBtn;
    if (l === getLang()) return;
    store.set("mg-lang", l);
    transition(() => {
      render(l);
      // content swapped in place: show it at once instead of replaying the scroll reveal
      document.querySelectorAll(".reveal").forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
      });
      observeReveals();
      bindSpotlight();
    }, "lang");
  })
);

/* ── theme: circular reveal from the toggle ── */
document.querySelector("[data-theme-toggle]")?.addEventListener("click", (e) => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const r = e.currentTarget.getBoundingClientRect();
  root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
  root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
  transition(() => {
    root.dataset.theme = next;
    store.set("mg-theme", next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0a0a0b" : "#f7f7f5");
  }, "theme");
});

/* ── cursor spotlight on tiles ── */
function bindSpotlight() {
  if (reduced || !matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".tile:not([data-spot])").forEach((el) => {
    el.dataset.spot = "";
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* ── nav: scrolled state, active link, mobile menu ── */
const nav = document.querySelector("[data-nav]");
const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const links = [...document.querySelectorAll(".nav__links a")];
const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    }),
  { rootMargin: "-40% 0px -55% 0px" }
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
