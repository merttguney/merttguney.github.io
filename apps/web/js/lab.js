import { ui, rrfDocs } from "./content.js";
import { t } from "./render.js";

/* ───────────── Convolution playground ───────────── */

const N = 12;
const K = 3;
const M = N - K + 1;

const KERNELS = {
  vedge: [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  hedge: [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  blur: [1, 1, 1, 1, 1, 1, 1, 1, 1].map((v) => v / 9),
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  laplace: [0, 1, 0, 1, -4, 1, 0, 1, 0]
};

const SAMPLE = [
  "............",
  "..########..",
  "..########..",
  ".........##.",
  "........##..",
  ".......##...",
  "......##....",
  ".....##.....",
  "....##......",
  "....##......",
  "....##......",
  "............"
];

export function initConv() {
  const inEl = document.querySelector("[data-conv-in]");
  const outEl = document.querySelector("[data-conv-out]");
  const kEl = document.querySelector("[data-conv-kernel]");
  const selEl = document.querySelector("[data-conv-kernels]");
  const reluEl = document.querySelector("[data-conv-relu]");
  const formulaEl = document.querySelector("[data-conv-formula]");
  if (!inEl || !outEl) return () => {};

  let input = SAMPLE.map((row) => [...row].map((c) => (c === "#" ? 1 : 0))).flat();
  let kernel = "vedge";
  let paint = null;

  const inCells = Array.from({ length: N * N }, (_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "cell";
    d.dataset.i = String(i);
    d.tabIndex = -1;
    inEl.appendChild(d);
    return d;
  });
  const outCells = Array.from({ length: M * M }, (_, i) => {
    const d = document.createElement("div");
    d.className = "cell";
    d.dataset.o = String(i);
    outEl.appendChild(d);
    return d;
  });
  const kCells = Array.from({ length: K * K }, () => {
    const d = document.createElement("div");
    d.className = "kcell";
    kEl.appendChild(d);
    return d;
  });

  function conv() {
    const out = new Array(M * M).fill(0);
    const w = KERNELS[kernel];
    for (let r = 0; r < M; r++)
      for (let c = 0; c < M; c++) {
        let s = 0;
        for (let i = 0; i < K; i++)
          for (let j = 0; j < K; j++) s += input[(r + i) * N + (c + j)] * w[i * K + j];
        out[r * M + c] = reluEl.checked ? Math.max(0, s) : s;
      }
    return out;
  }

  function draw() {
    inCells.forEach((d, i) => d.classList.toggle("on", input[i] > 0));
    const out = conv();
    const max = Math.max(1e-6, ...out.map(Math.abs));
    out.forEach((v, i) => {
      const a = Math.abs(v) / max;
      outCells[i].style.setProperty("--a", a.toFixed(3));
      outCells[i].classList.toggle("neg", v < 0);
      outCells[i].dataset.v = v.toFixed(2);
    });
    KERNELS[kernel].forEach((v, i) => {
      const txt = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/^0/, "");
      kCells[i].textContent = txt;
      kCells[i].classList.toggle("pos", v > 0);
      kCells[i].classList.toggle("neg", v < 0);
    });
    formulaEl.textContent = reluEl.checked ? "y = max(0, Σ x·w)" : "y = Σ x·w";
  }

  function renderKernelButtons() {
    selEl.innerHTML = Object.keys(KERNELS)
      .map(
        (k) =>
          `<button type="button" role="radio" aria-checked="${k === kernel}" data-k="${k}">${t(ui.lab.kernels[k])}</button>`
      )
      .join("");
  }

  selEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    kernel = b.dataset.k;
    renderKernelButtons();
    draw();
  });
  reluEl.addEventListener("change", draw);

  const cellAt = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && el.closest ? el.closest("[data-i]") : null;
  };
  inEl.addEventListener("pointerdown", (e) => {
    const c = cellAt(e);
    if (!c) return;
    e.preventDefault();
    const i = +c.dataset.i;
    paint = input[i] ? 0 : 1;
    input[i] = paint;
    inEl.setPointerCapture(e.pointerId);
    draw();
  });
  inEl.addEventListener("pointermove", (e) => {
    if (paint === null) return;
    const c = cellAt(e);
    if (!c) return;
    const i = +c.dataset.i;
    if (input[i] !== paint) {
      input[i] = paint;
      draw();
    }
  });
  const stop = () => (paint = null);
  inEl.addEventListener("pointerup", stop);
  inEl.addEventListener("pointercancel", stop);

  outEl.addEventListener("pointerover", (e) => {
    const o = e.target.closest("[data-o]");
    inCells.forEach((d) => d.classList.remove("rf"));
    outCells.forEach((d) => d.classList.remove("hot"));
    if (!o) return;
    const idx = +o.dataset.o;
    const r = Math.floor(idx / M);
    const c = idx % M;
    o.classList.add("hot");
    for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) inCells[(r + i) * N + (c + j)].classList.add("rf");
    formulaEl.textContent = `y[${r},${c}] = ${o.dataset.v}`;
  });
  outEl.addEventListener("pointerleave", () => {
    inCells.forEach((d) => d.classList.remove("rf"));
    outCells.forEach((d) => d.classList.remove("hot"));
    draw();
  });

  document.querySelector("[data-conv-clear]")?.addEventListener("click", () => {
    input = input.map(() => 0);
    draw();
  });
  document.querySelector("[data-conv-sample]")?.addEventListener("click", () => {
    input = SAMPLE.map((row) => [...row].map((c) => (c === "#" ? 1 : 0))).flat();
    draw();
  });

  renderKernelButtons();
  draw();
  return () => {
    renderKernelButtons();
    draw();
  };
}

/* ───────────── Reciprocal Rank Fusion ───────────── */

export function initRrf() {
  const lists = {
    sem: ["a", "c", "f", "b", "d", "e"],
    lex: ["b", "a", "d", "e", "f", "c"]
  };
  const kInput = document.querySelector("[data-rrf-k]");
  const kVal = document.querySelector("[data-rrf-kval]");
  const els = {
    sem: document.querySelector('[data-rank="sem"]'),
    lex: document.querySelector('[data-rank="lex"]'),
    fused: document.querySelector('[data-rank="fused"]')
  };
  if (!els.sem) return () => {};

  let drag = null;

  function item(id, listKey, pos) {
    return `<li draggable="true" data-id="${id}" data-list="${listKey}">
      <span class="rank__pos">${pos + 1}</span>
      <span class="rank__doc"><i class="dot dot--${id}"></i>${t(rrfDocs[id])}</span>
      <span class="rank__btns">
        <button type="button" data-move="-1" aria-label="up">↑</button>
        <button type="button" data-move="1" aria-label="down">↓</button>
      </span>
    </li>`;
  }

  function fuse() {
    const k = +kInput.value;
    const score = {};
    for (const key of ["sem", "lex"])
      lists[key].forEach((id, r) => (score[id] = (score[id] ?? 0) + 1 / (k + r + 1)));
    return Object.entries(score).sort((a, b) => b[1] - a[1]);
  }

  function flip(container, fn) {
    const before = new Map(
      [...container.children].map((li) => [li.dataset.id, li.getBoundingClientRect().top])
    );
    fn();
    [...container.children].forEach((li) => {
      const prev = before.get(li.dataset.id);
      if (prev === undefined) return;
      const dy = prev - li.getBoundingClientRect().top;
      if (!dy) return;
      li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(.2,.7,.1,1)"
      });
    });
  }

  function draw() {
    kVal.textContent = kInput.value;
    for (const key of ["sem", "lex"]) {
      flip(els[key], () => {
        els[key].innerHTML = lists[key].map((id, i) => item(id, key, i)).join("");
      });
    }
    const fused = fuse();
    const max = fused[0][1];
    flip(els.fused, () => {
      els.fused.innerHTML = fused
        .map(
          ([id, s], i) => `<li data-id="${id}">
          <span class="rank__pos">${i + 1}</span>
          <span class="rank__doc"><i class="dot dot--${id}"></i>${t(rrfDocs[id])}</span>
          <span class="rank__score"><i style="--w:${((s / max) * 100).toFixed(1)}%"></i><b>${s.toFixed(4)}</b></span>
        </li>`
        )
        .join("");
    });
  }

  function move(key, id, delta) {
    const arr = lists[key];
    const i = arr.indexOf(id);
    const j = Math.min(arr.length - 1, Math.max(0, i + delta));
    if (i === j) return;
    arr.splice(i, 1);
    arr.splice(j, 0, id);
    draw();
  }

  for (const key of ["sem", "lex"]) {
    const el = els[key];
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-move]");
      if (!b) return;
      move(key, b.closest("li").dataset.id, +b.dataset.move);
    });
    el.addEventListener("dragstart", (e) => {
      const li = e.target.closest("li");
      drag = { key, id: li.dataset.id };
      li.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", li.dataset.id);
    });
    el.addEventListener("dragend", (e) => {
      e.target.closest("li")?.classList.remove("dragging");
      drag = null;
    });
    el.addEventListener("dragover", (e) => {
      if (!drag || drag.key !== key) return;
      e.preventDefault();
    });
    el.addEventListener("drop", (e) => {
      if (!drag || drag.key !== key) return;
      e.preventDefault();
      const over = e.target.closest("li");
      if (!over) return;
      const to = lists[key].indexOf(over.dataset.id);
      const from = lists[key].indexOf(drag.id);
      move(key, drag.id, to - from);
    });
  }
  kInput.addEventListener("input", draw);

  draw();
  return draw;
}
