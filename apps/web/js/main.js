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
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0f0e0c" : "#f3efe7");
  palette = readPalette();
  paintPortrait(performance.now());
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

/* ── nav: scrolled state, active link, progress, mobile menu ── */
const nav = document.querySelector("[data-nav]");
const bar = document.querySelector(".progress span");
function onScroll() {
  const y = scrollY;
  nav.classList.toggle("is-scrolled", y > 12);
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  root.style.setProperty("--hero-fade", String(Math.max(0, 1 - y / (innerHeight * 0.9))));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const links = [...document.querySelectorAll(".nav__links a")];
const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    }),
  { rootMargin: "-45% 0px -50% 0px" }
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

/* ── palette from CSS ── */
function readPalette() {
  const cs = getComputedStyle(root);
  const g = (n) => cs.getPropertyValue(n).trim();
  return { a1: g("--c1"), a2: g("--c2"), a3: g("--c3"), ink: g("--text"), line: g("--net-line") };
}
let palette = readPalette();

/* ── background: a quiet neural network doing forward passes ── */
const canvas = document.querySelector(".net-bg");
const ctx = canvas.getContext("2d");
let W = 0;
let H = 0;
let nodes = [];
let edges = [];
let pulses = [];
const DPR = Math.min(2, devicePixelRatio || 1);

function buildNet() {
  W = canvas.width = innerWidth * DPR;
  H = canvas.height = innerHeight * DPR;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  const layers = innerWidth < 720 ? [4, 6, 6, 3] : [5, 8, 10, 8, 4];
  const x0 = W * (innerWidth < 720 ? 0.3 : 0.5);
  const x1 = W * 0.96;
  nodes = [];
  edges = [];
  layers.forEach((count, li) => {
    const x = x0 + ((x1 - x0) * li) / (layers.length - 1);
    for (let i = 0; i < count; i++) {
      const y = H * (innerWidth < 720 ? 0.12 : 0.16) + ((H * (innerWidth < 720 ? 0.3 : 0.5)) * (i + 0.5)) / count;
      nodes.push({ x, y, li, phase: Math.random() * Math.PI * 2, act: 0 });
    }
  });
  for (const a of nodes)
    for (const b of nodes)
      if (b.li === a.li + 1 && Math.random() < 0.55) edges.push({ a, b, w: Math.random() * 2 - 1 });
  pulses = [];
}

function spawnPulse() {
  const starts = edges.filter((e) => e.a.li === 0);
  const e = starts[(Math.random() * starts.length) | 0];
  if (e) pulses.push({ e, p: 0, c: Math.random() < 0.5 ? "a1" : Math.random() < 0.5 ? "a2" : "a3" });
}

let last = 0;
let spawnAcc = 0;
function frame(now) {
  const dt = Math.min(50, now - last) / 1000;
  last = now;
  ctx.clearRect(0, 0, W, H);
  const fade = parseFloat(getComputedStyle(root).getPropertyValue("--hero-fade")) || 0;
  if (fade > 0.01) {
    ctx.globalAlpha = fade;
    ctx.lineWidth = DPR * 0.6;
    ctx.strokeStyle = palette.line;
    ctx.beginPath();
    for (const e of edges) {
      ctx.moveTo(e.a.x, e.a.y);
      ctx.lineTo(e.b.x, e.b.y);
    }
    ctx.stroke();

    spawnAcc += dt;
    if (!reduced && spawnAcc > 0.22 && pulses.length < 40) {
      spawnAcc = 0;
      spawnPulse();
    }
    const next = [];
    for (const p of pulses) {
      p.p += dt * 0.9;
      const { a, b } = p.e;
      if (p.p >= 1) {
        b.act = 1;
        const outs = edges.filter((e) => e.a === b);
        if (outs.length && Math.random() < 0.8) next.push({ e: outs[(Math.random() * outs.length) | 0], p: 0, c: p.c });
        continue;
      }
      const x = a.x + (b.x - a.x) * p.p;
      const y = a.y + (b.y - a.y) * p.p;
      const tx = a.x + (b.x - a.x) * Math.max(0, p.p - 0.12);
      const ty = a.y + (b.y - a.y) * Math.max(0, p.p - 0.12);
      const grad = ctx.createLinearGradient(tx, ty, x, y);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, palette[p.c]);
      ctx.strokeStyle = grad;
      ctx.lineWidth = DPR * 1.6;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.stroke();
      next.push(p);
    }
    pulses = next;

    for (const n of nodes) {
      n.act = Math.max(0, n.act - dt * 1.4);
      const r = DPR * (2.2 + n.act * 2.6);
      ctx.fillStyle = palette.ink;
      ctx.globalAlpha = fade * (0.18 + n.act * 0.6);
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      if (n.act > 0.05) {
        ctx.globalAlpha = fade * n.act * 0.25;
        ctx.fillStyle = palette.a1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  if (!reduced) requestAnimationFrame(frame);
}
buildNet();
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    buildNet();
    if (reduced) frame(performance.now());
  }, 150);
});
requestAnimationFrame(frame);

/* ── portrait: initials as a living feature map ── */
const pc = document.querySelector(".portrait__canvas");
const pctx = pc?.getContext("2d");
const GX = 28;
const GY = 35;
let glyph = null;
let pointer = { x: -1, y: -1 };

function buildGlyph() {
  const S = 8;
  const off = document.createElement("canvas");
  off.width = GX * S;
  off.height = GY * S;
  const o = off.getContext("2d");
  o.fillStyle = "#000";
  o.textAlign = "center";
  o.textBaseline = "alphabetic";
  o.font = `600 ${GX * S * 0.62}px 'Inter Tight', system-ui, sans-serif`;
  o.fillText("m", off.width / 2, off.height * 0.47);
  o.fillText("g", off.width / 2, off.height * 0.86);
  const d = o.getImageData(0, 0, off.width, off.height).data;
  glyph = new Float32Array(GX * GY);
  for (let y = 0; y < GY; y++)
    for (let x = 0; x < GX; x++) {
      let sum = 0;
      for (let j = 0; j < S; j++)
        for (let i = 0; i < S; i++) sum += d[((y * S + j) * off.width + (x * S + i)) * 4 + 3];
      glyph[y * GX + x] = sum / (S * S * 255);
    }
}

function paintPortrait(now) {
  if (!pctx) return;
  if (!glyph) buildGlyph();
  const w = pc.width;
  const h = pc.height;
  pctx.clearRect(0, 0, w, h);
  const cw = w / GX;
  const ch = h / GY;
  const time = now / 1000;
  const cols = [palette.a1, palette.a2, palette.a3];
  for (let y = 0; y < GY; y++)
    for (let x = 0; x < GX; x++) {
      const g = glyph[y * GX + x];
      const wave = 0.5 + 0.5 * Math.sin(time * 1.3 + x * 0.35 + y * 0.22);
      const near = pointer.x >= 0 && Math.abs(x - pointer.x) <= 1 && Math.abs(y - pointer.y) <= 1;
      const v = Math.min(1, g * (0.55 + 0.45 * wave) + (near ? 0.5 : 0));
      if (v < 0.04) {
        pctx.globalAlpha = 0.07;
        pctx.fillStyle = palette.ink;
        pctx.fillRect(x * cw + cw * 0.42, y * ch + ch * 0.42, cw * 0.16, ch * 0.16);
        continue;
      }
      const idx = Math.min(2, Math.floor(((x + y * 0.6) / (GX + GY * 0.6)) * 3));
      pctx.globalAlpha = v;
      pctx.fillStyle = cols[idx];
      const s = 0.22 + 0.7 * v;
      pctx.fillRect(x * cw + (cw * (1 - s)) / 2, y * ch + (ch * (1 - s)) / 2, cw * s, ch * s);
    }
  pctx.globalAlpha = 1;
}

if (pc) {
  pc.parentElement.addEventListener("pointermove", (e) => {
    const r = pc.getBoundingClientRect();
    pointer = { x: Math.floor(((e.clientX - r.left) / r.width) * GX), y: Math.floor(((e.clientY - r.top) / r.height) * GY) };
  });
  pc.parentElement.addEventListener("pointerleave", () => (pointer = { x: -1, y: -1 }));
  let visible = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !reduced) requestAnimationFrame(loop);
  }).observe(pc);
  const loop = (now) => {
    paintPortrait(now);
    if (visible && !reduced) requestAnimationFrame(loop);
  };
  document.fonts?.ready.then(() => {
    glyph = null;
    paintPortrait(performance.now());
  });
  paintPortrait(0);
}
