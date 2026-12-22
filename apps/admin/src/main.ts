/**
 * Portfolio admin: sign in with an email link (Neon Auth), edit the single `site_content` row
 * through a form generated from the content's shape, validate with the site's zod schema, save.
 * Security lives in the database: RLS lets only the owner update, so this page holds no secrets.
 */
import { createClient } from "@neon/neon-js";
import { contentSchema, type Content } from "../../web/src/content/schema.ts";
import { NEON } from "../../../scripts/neon.ts";
import { dropEmptyOptionals } from "./tidy.ts";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Path = (string | number)[];

const client = createClient({ auth: { url: NEON.auth }, dataApi: { url: NEON.dataApi } });

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const views = ["loading", "login", "denied", "editor"] as const;
const show = (v: (typeof views)[number]) =>
  views.forEach((name) => ($(`[data-view="${name}"]`).hidden = name !== v));

const TABS: Record<string, string> = {
  profile: "Profil",
  interests: "İlgi alanları",
  about: "Hakkımda",
  projects: "Projeler",
  experience: "Deneyim",
  skills: "Yetenekler",
  education: "Eğitim",
  certificates: "Sertifikalar",
  posts: "Blog",
  ui: "Arayüz metinleri"
};

/* ── templates for things the content may not have yet ── */

const L = (): Json => ({ tr: "", en: "" });
const DETAIL = (): Json => ({ period: L(), role: L(), problem: L(), solution: L(), architecture: L(), results: L(), links: [] });
const POST = (): Json => ({
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  published: false,
  title: L(),
  summary: L(),
  body: L(),
  tags: []
});
/** What "+ Ekle" puts into an empty list, by the list's key. */
const ITEM: Record<string, () => Json> = {
  posts: POST,
  links: () => ({ label: L(), url: "https://" }),
  tags: () => "",
  points: L,
  stack: () => ""
};
/** Long Markdown fields: always a big text box, with a syntax hint. */
const MARKDOWN = new Set(["problem", "solution", "architecture", "results", "body"]);
const MD_HINT = "Markdown: ## başlık, - madde, **kalın**, `kod`, [link](https://…). Boş satır = yeni paragraf.";

const PUBLISH = "https://br-weathered-wave-bhaxpk2a-publish.compute.c-10.eu-central-1.aws.neon.tech/";

let loaded: { data: Content; updatedAt: string } | null = null;
let draft: Record<string, Json> = {};
let tab = "profile";
let raw = false;

/* ── auth ── */

async function boot(): Promise<void> {
  show("loading");
  const { data } = await client.auth.getSession();
  // A magic link that was already used or expired comes back as ?error=...; drop it from the URL.
  const authError = new URLSearchParams(location.search).get("error");
  if (authError) history.replaceState(null, "", location.pathname);
  if (!data?.session) {
    show("login");
    if (authError) {
      const msg = $("[data-login-msg]");
      msg.className = "msg bad";
      msg.textContent = "Giriş linki geçersiz ya da süresi dolmuş. Yeni bir link iste.";
    }
    return;
  }
  $("[data-who]").textContent = data.user.email;
  $("[data-signout]").hidden = false;
  // A sleeping database can fail the first call; that is not a "no access" answer.
  let { data: isAdmin, error } = await client.rpc("am_i_admin");
  if (error) {
    await new Promise((r) => setTimeout(r, 2000));
    ({ data: isAdmin, error } = await client.rpc("am_i_admin"));
  }
  if (error) throw new Error(`yetki kontrol edilemedi (${error.message}); sayfayı yenile`);
  if (isAdmin !== true) {
    show("denied");
    return;
  }
  await load();
  show("editor");
  void refreshPublish();
}

/* ── publish now ── */

type Run = { status: string; conclusion: string | null; url: string; at: string };

async function callPublish(method: "GET" | "POST"): Promise<{ run?: Run | null; started?: boolean; running?: boolean; error?: string }> {
  const { data } = await client.auth.getSession();
  const token = data?.session?.token;
  if (!token) return { error: "unauthorized" };
  const res = await fetch(PUBLISH, { method, headers: { Authorization: `Bearer ${token}` } });
  return res.json().catch(() => ({ error: `HTTP ${res.status}` }));
}

function publishStatus(text: string, kind: "" | "ok" | "bad", url?: string): void {
  const box = $("[data-publish]");
  box.className = `publish ${kind}`;
  const span = $("[data-publish-status]");
  span.textContent = text;
  if (url) span.append(" ", Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener", textContent: "Ayrıntı ↗" }));
}

let poll: number | undefined;
/** Set when the button is clicked: until GitHub lists a run started after it, show "queued". */
let waitingSince = 0;
async function refreshPublish(): Promise<void> {
  $("[data-publish]").hidden = false;
  const r = await callPublish("GET").catch(() => ({ error: "network" }) as const);
  if ("error" in r && r.error) {
    $("[data-publish-btn]").toggleAttribute("disabled", r.error === "not_configured");
    if (r.error === "not_configured") publishStatus("Yayınla butonu henüz kurulmadı; kayıtlar birkaç saat içinde kendiliğinden yansır.", "");
    return;
  }
  const run = "run" in r ? r.run : null;
  clearTimeout(poll);
  if (waitingSince && (!run || Date.parse(run.at) < waitingSince - 10_000)) {
    if (Date.now() - waitingSince < 60_000) {
      publishStatus("Başlatıldı, GitHub sıraya alıyor…", "");
      poll = window.setTimeout(refreshPublish, 4000);
      return;
    }
  }
  waitingSince = 0;
  const busy = !!run && run.status !== "completed";
  // While one is running you can start another (it waits its turn): the running one may have missed the last save.
  $<HTMLButtonElement>("[data-publish-btn]").disabled = busy && run.status !== "in_progress";
  if (!run) return publishStatus("Henüz yayın yok.", "");
  const when = new Date(run.at).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
  if (busy) {
    publishStatus(`Yayınlanıyor (${when})… İçerik çekilip site yeniden derleniyor, birkaç dakika sürer.`, "", run.url);
    poll = window.setTimeout(refreshPublish, 15_000);
  } else if (run.conclusion === "success") publishStatus(`Son yayın: ${when} ✓`, "ok", run.url);
  else publishStatus(`Son yayın başarısız (${when}).`, "bad", run.url);
}

$("[data-publish-btn]").addEventListener("click", async () => {
  if (isDirty() && !confirm("Kaydedilmemiş değişiklikler yayına girmez. Yine de yayınlansın mı?")) return;
  $<HTMLButtonElement>("[data-publish-btn]").disabled = true;
  publishStatus("Başlatılıyor…", "");
  const r = await callPublish("POST").catch(() => ({ error: "network" }));
  if (r.error) {
    publishStatus(r.error === "unauthorized" ? "Oturum düştü; sayfayı yenile." : "Başlatılamadı, biraz sonra tekrar dene.", "bad");
    $<HTMLButtonElement>("[data-publish-btn]").disabled = false;
    return;
  }
  // GitHub lists the new run a few seconds after the dispatch.
  if ("started" in r && r.started) waitingSince = Date.now();
  setTimeout(refreshPublish, 3000);
});

$("[data-login]").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
  const msg = $("[data-login-msg]");
  msg.className = "msg";
  msg.textContent = "Gönderiliyor…";
  try {
    await client.auth.signIn.magicLink({ email, callbackURL: location.origin + location.pathname });
    msg.textContent = "Kayıtlı bir hesapsa giriş linki e-postana gönderildi. Link 10 dakika geçerli.";
  } catch (err) {
    msg.className = "msg bad";
    msg.textContent = `Gönderilemedi: ${(err as Error).message}`;
  }
});

$("[data-signout]").addEventListener("click", async () => {
  await client.auth.signOut();
  location.reload();
});

/* ── data ── */

async function load(): Promise<void> {
  const { data, error } = await client.from("site_content").select("data, updated_at").eq("id", "main").single();
  if (error || !data) throw new Error(error?.message ?? "content not found");
  const row = data as { data: Content; updated_at: string };
  loaded = { data: row.data, updatedAt: row.updated_at };
  draft = structuredClone(row.data) as unknown as Record<string, Json>;
  renderTabs();
  renderForm();
  validate();
  void loadHistory();
}

async function loadHistory(): Promise<void> {
  const { data } = await client
    .from("site_content_revisions")
    .select("id, saved_at")
    .order("id", { ascending: false })
    .limit(20);
  const list = $("[data-history]");
  const rows = (data ?? []) as { id: number; saved_at: string }[];
  list.innerHTML = rows.length ? "" : "<li>Henüz geçmiş kayıt yok.</li>";
  for (const r of rows) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${new Date(r.saved_at).toLocaleString("tr-TR")}</span>`;
    const b = button("Bu sürümü yükle", async () => {
      const { data: rev } = await client.from("site_content_revisions").select("data").eq("id", r.id).single();
      if (!rev) return;
      draft = structuredClone((rev as { data: Record<string, Json> }).data);
      renderForm();
      validate();
      setStatus("Eski sürüm yüklendi. Kaydedersen yayına girer.", "");
    });
    li.append(b);
    list.append(li);
  }
}

$("[data-save]").addEventListener("click", async () => {
  const parsed = contentSchema.safeParse(dropEmptyOptionals(draft));
  if (!parsed.success || !loaded) return;
  setStatus("Kaydediliyor…", "");
  // Optimistic lock: only update if nobody saved since we loaded.
  const { data, error } = await client
    .from("site_content")
    .update({ data: parsed.data })
    .eq("id", "main")
    .eq("updated_at", loaded.updatedAt)
    .select("updated_at");
  if (error) return setStatus(`Kaydedilemedi: ${error.message}`, "bad");
  if (!data?.length) return setStatus("Başka bir yerden kaydedilmiş. Sayfayı yenileyip tekrar dene.", "bad");
  loaded = { data: parsed.data, updatedAt: (data[0] as { updated_at: string }).updated_at };
  validate();
  setStatus("Kaydedildi. Hemen görmek için “Şimdi yayınla”ya bas.", "ok");
  void loadHistory();
});

$("[data-reset]").addEventListener("click", () => {
  if (!loaded) return;
  draft = structuredClone(loaded.data) as unknown as Record<string, Json>;
  renderForm();
  validate();
  setStatus("", "");
});

$("[data-raw-toggle]").addEventListener("click", () => {
  raw = !raw;
  $("[data-raw-toggle]").textContent = raw ? "Form" : "JSON";
  renderForm();
});

$<HTMLTextAreaElement>("[data-raw]").addEventListener("input", (e) => {
  try {
    draft = JSON.parse((e.target as HTMLTextAreaElement).value);
    validate();
  } catch {
    showErrors(["JSON sözdizimi hatalı"]);
    $<HTMLButtonElement>("[data-save]").disabled = true;
  }
});

addEventListener("beforeunload", (e) => {
  if (isDirty()) e.preventDefault();
});

/* ── validation ── */

const isDirty = () => !!loaded && JSON.stringify(draft) !== JSON.stringify(loaded.data);

function validate(): void {
  const parsed = contentSchema.safeParse(dropEmptyOptionals(draft));
  const errors = parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join(" › ")}: ${i.message}`);
  showErrors(errors);
  $<HTMLButtonElement>("[data-save]").disabled = !parsed.success || !isDirty();
  if (isDirty() && parsed.success) setStatus("Kaydedilmemiş değişiklik var", "");
}

function showErrors(errors: string[]): void {
  const ul = $("[data-errors]");
  ul.hidden = !errors.length;
  ul.replaceChildren(
    ...errors.slice(0, 12).map((e) => Object.assign(document.createElement("li"), { textContent: e }))
  );
}

function setStatus(text: string, kind: "" | "ok" | "bad"): void {
  const s = $("[data-status]");
  s.textContent = text;
  s.className = `status ${kind}`;
}

/* ── form generated from the content's shape ── */

function renderTabs(): void {
  const nav = $("[data-tabs]");
  nav.replaceChildren(
    ...Object.entries(TABS).map(([key, label]) => {
      const b = button(label, () => {
        tab = key;
        renderTabs();
        renderForm();
      });
      b.setAttribute("aria-current", String(key === tab));
      return b;
    })
  );
}

function renderForm(): void {
  const form = $("[data-form]");
  const rawEl = $<HTMLTextAreaElement>("[data-raw]");
  form.hidden = raw;
  rawEl.hidden = !raw;
  $("[data-tabs]").style.visibility = raw ? "hidden" : "visible";
  if (raw) {
    rawEl.value = JSON.stringify(draft, null, 2);
    return;
  }
  if (tab === "posts" && !Array.isArray(draft.posts)) draft.posts = [];
  form.replaceChildren(editor(draft[tab] ?? null, [tab]));
}

const isLocalized = (v: Json): v is { tr: string; en: string } =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).length === 2 &&
  typeof v.tr === "string" &&
  typeof v.en === "string";

function get(path: Path): Json {
  return path.reduce<Json>((o, k) => (o as Record<string | number, Json>)[k] ?? null, draft as Json);
}
function set(path: Path, value: Json): void {
  const parent = get(path.slice(0, -1)) as Record<string | number, Json>;
  parent[path[path.length - 1]!] = value;
  validate();
}

function editor(value: Json, path: Path): HTMLElement {
  if (isLocalized(value)) {
    const pair = document.createElement("div");
    pair.className = "pair";
    for (const lang of ["tr", "en"] as const) {
      const wrap = document.createElement("div");
      wrap.append(Object.assign(document.createElement("small"), { textContent: lang.toUpperCase() }));
      wrap.append(textInput(value[lang], (v) => set([...path, lang], v), isMd(path)));
      pair.append(wrap);
    }
    if (!isMd(path)) return pair;
    const box = document.createElement("div");
    box.append(pair, Object.assign(document.createElement("small"), { className: "hint", textContent: MD_HINT }));
    return box;
  }
  if (typeof value === "string") return textInput(value, (v) => set(path, v));
  if (typeof value === "boolean") {
    const cb = Object.assign(document.createElement("input"), { type: "checkbox", checked: value });
    cb.style.width = "auto";
    cb.addEventListener("change", () => set(path, cb.checked));
    return cb;
  }
  if (value === null) {
    const b = button("+ Ekle (TR/EN)", () => {
      set(path, { tr: "", en: "" });
      renderForm();
    });
    return b;
  }
  if (Array.isArray(value)) {
    const box = document.createElement("div");
    value.forEach((item, i) => {
      const row = document.createElement("div");
      row.className = "item";
      const bar = document.createElement("div");
      bar.className = "item-bar";
      bar.append(
        button("↑", () => move(path, i, -1), i === 0),
        button("↓", () => move(path, i, 1), i === value.length - 1),
        button("✕", () => {
          if (confirm("Bu öğe silinsin mi?")) {
            value.splice(i, 1);
            validate();
            renderForm();
          }
        })
      );
      row.append(bar, editor(item, [...path, i]));
      box.append(row);
    });
    box.append(
      button("+ Ekle", () => {
        const key = String(path[path.length - 1]);
        const last = value[value.length - 1];
        value.push(last !== undefined ? blank(last) : (ITEM[key]?.() ?? ""));
        validate();
        renderForm();
      })
    );
    return box;
  }
  if (typeof value === "object") {
    const fs = document.createElement("div");
    for (const [key, child] of Object.entries(value)) {
      const field = document.createElement("div");
      field.className = "field";
      field.append(Object.assign(document.createElement("label"), { textContent: key }));
      const inner = editor(child, [...path, key]);
      if (!isLocalized(child) && child && typeof child === "object") {
        const set = document.createElement("fieldset");
        set.append(Object.assign(document.createElement("legend"), { textContent: key }), inner);
        fs.append(set);
        continue;
      }
      field.append(inner);
      fs.append(field);
    }
    // A project without its own page yet: offer one.
    if (path.length === 2 && path[0] === "projects" && !("detail" in value)) {
      fs.append(
        button("+ Detay sayfası ekle", () => {
          const p = value as Record<string, Json>;
          const title = (p.title as { en?: string } | null)?.en ?? "";
          p.slug ??= title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          p.detail = DETAIL();
          validate();
          renderForm();
        })
      );
    }
    return fs;
  }
  return textInput(String(value), (v) => set(path, v));
}

function move(path: Path, i: number, d: -1 | 1): void {
  const arr = get(path) as Json[];
  const [x] = arr.splice(i, 1);
  arr.splice(i + d, 0, x!);
  validate();
  renderForm();
}

/** An empty copy of an item, keeping its shape (and enum-like values such as icon keys). */
function blank(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return v.length ? [blank(v[0]!)] : [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, c]) => [k, k === "icon" ? c : blank(c)]));
  return v;
}

const isMd = (path: Path) => MARKDOWN.has(String(path[path.length - 1]));

function textInput(value: string, onInput: (v: string) => void, markdown = false): HTMLElement {
  const long = markdown || value.length > 70;
  const el = document.createElement(long ? "textarea" : "input");
  el.value = value;
  if (long) (el as HTMLTextAreaElement).rows = markdown ? Math.min(24, Math.max(6, value.split("\n").length + Math.ceil(value.length / 90))) : Math.min(8, Math.ceil(value.length / 70));
  el.addEventListener("input", () => onInput(el.value));
  return el;
}

function button(label: string, onClick: () => void, disabled = false): HTMLButtonElement {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: label, disabled });
  b.addEventListener("click", onClick);
  return b;
}

boot().catch((err: Error) => {
  show("login");
  const msg = $("[data-login-msg]");
  msg.className = "msg bad";
  msg.textContent = `Hata: ${err.message}`;
});
