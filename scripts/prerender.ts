/**
 * Runs after `vite build`: writes a real HTML file for every project page and published post, the blog
 * index, sitemap.xml and robots.txt. Each page reuses the built index.html (same hashed CSS/JS, nav and
 * footer) with its own <main>, title, description and canonical URL, so search engines and link
 * previews see the content without running JavaScript. The browser then takes over (language switch).
 *
 *   tsx scripts/prerender.ts      (part of `npm run build`)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import content from "../apps/web/src/content/content.json" with { type: "json" };
import { contentSchema } from "../apps/web/src/content/schema.ts";
import { pageMain, pageMeta, projectPages, publishedPosts, type Page } from "../apps/web/src/pages.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "apps/web/dist");
const BASE = process.env.VITE_BASE ?? "/";
const SITE = (process.env.SITE_URL ?? "https://mertguney.dev").replace(/\/$/, "");
const LANG = "tr" as const;

const c = contentSchema.parse(content);
const template = readFileSync(join(dist, "index.html"), "utf8");
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function build(page: Page, path: string): void {
  const meta = pageMeta(c, page, LANG);
  const url = `${SITE}${BASE}${path}`;
  const body =
    page.kind === "blog" ? `<body data-page="blog">` : `<body data-page="${page.kind}" data-slug="${page.slug}">`;
  let html = template
    // Home-page anchors point back to the home page from here.
    .replace(/href="#(?!main")/g, `href="${BASE}#`)
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(meta.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${attr(meta.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${attr(meta.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${attr(meta.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/<body>/, body)
    .replace(/<main id="main" class="wrap">[\s\S]*?<\/main>/, `<main id="main" class="wrap page" data-page-main>${pageMain(c, page, LANG, BASE)}</main>`);
  if (!html.includes("data-page-main")) throw new Error(`prerender: <main> not found in index.html (${path})`);
  // Each page also has an English twin through the language toggle; tell crawlers it is one URL.
  html = html.replace("</head>", `    <meta property="og:url" content="${url}" />\n  </head>`);
  const file = join(dist, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// Home page: who this site is about, for search engines (a name search should find this site).
const p = c.profile;
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: p.name,
  alternateName: p.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""),
  url: `${SITE}${BASE}`,
  image: `${SITE}${BASE}${p.photo}`,
  jobTitle: p.role.en,
  description: p.lead.en,
  address: { "@type": "PostalAddress", addressLocality: "Istanbul", addressCountry: "TR" },
  sameAs: [p.linkedin, p.github],
  knowsAbout: ["Artificial intelligence", "Large language models", "Retrieval-augmented generation", "Text-to-SQL", "Model Context Protocol"]
};
const home = join(dist, "index.html");
writeFileSync(
  home,
  template.replace("</head>", `    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>\n  </head>`)
);

const urls: string[] = [`${SITE}${BASE}`];
for (const p of projectPages(c)) {
  build({ kind: "project", slug: p.slug }, `projects/${p.slug}/`);
  urls.push(`${SITE}${BASE}projects/${p.slug}/`);
}
build({ kind: "blog" }, "blog/");
// DRAFTS=1 also builds unpublished posts (local review only; never listed or put in the sitemap).
const posts = publishedPosts(c);
if (process.env.DRAFTS === "1")
  for (const p of (c.posts ?? []).filter((x) => !x.published)) build({ kind: "post", slug: p.slug }, `blog/${p.slug}/`);
if (posts.length) urls.push(`${SITE}${BASE}blog/`);
for (const p of posts) {
  build({ kind: "post", slug: p.slug }, `blog/${p.slug}/`);
  urls.push(`${SITE}${BASE}blog/${p.slug}/`);
}

writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}${BASE}sitemap.xml\n`);

console.log(`prerendered ${projectPages(c).length} project pages, ${posts.length} posts, blog index, sitemap (${urls.length} URLs)`);
