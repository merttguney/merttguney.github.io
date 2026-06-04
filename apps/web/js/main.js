import portfolioFallback from "../../../data/portfolio.json";
import { renderPortfolio } from "./render.js";

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const header = document.querySelector(".site-header");
const cursor = document.querySelector(".cursor");
const cursorRing = document.querySelector(".cursor-ring");
const errorEl = document.querySelector("[data-load-error]");
const loadScreen = document.querySelector(".load-screen");

let mouseX = 0;
let mouseY = 0;
let ringX = 0;
let ringY = 0;

function showLoadError(message) {
  document.body.classList.remove("is-ready");
  document.body.classList.add("is-loading");
  if (loadScreen) loadScreen.hidden = true;
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
}

function showPortfolio() {
  document.body.classList.remove("is-loading");
  document.body.classList.add("is-ready");
  if (loadScreen) loadScreen.hidden = true;
  if (errorEl) errorEl.hidden = true;

  document.querySelectorAll(".reveal, .reveal-on-scroll").forEach((el) => {
    el.classList.add("is-visible");
  });
}

function paintPortfolio(portfolio) {
  renderPortfolio(portfolio);
  showPortfolio();
  initScrollObserver();
  bindCursorHover();
}

async function fetchPortfolio() {
  const origins = ["", "http://127.0.0.1:4000", "http://localhost:4000"];
  let lastError = null;

  for (const origin of origins) {
    try {
      const response = await fetch(`${origin}/api/portfolio`);
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? `API ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof TypeError) {
    throw new Error("API çevrimdışı — yerel portfolio.json gösteriliyor.");
  }

  throw lastError instanceof Error ? lastError : new Error("API yüklenemedi.");
}

async function loadPortfolio() {
  paintPortfolio(portfolioFallback);

  try {
    const portfolio = await fetchPortfolio();
    renderPortfolio(portfolio);
    initScrollObserver();
  } catch (error) {
    console.warn("[portfolio] API sync failed:", error);
  }
}

function onScroll() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

function bindCursorHover() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  document.querySelectorAll("a, button, .project-card").forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("is-hovering"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("is-hovering"));
  });
}

if (window.matchMedia("(pointer: fine)").matches && cursor && cursorRing) {
  document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }

  animateRing();
}

let scrollObserver;

function initScrollObserver() {
  if (scrollObserver) {
    scrollObserver.disconnect();
  }

  scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          scrollObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
  );

  document.querySelectorAll(".reveal-on-scroll").forEach((el) => scrollObserver.observe(el));
}

loadPortfolio();
