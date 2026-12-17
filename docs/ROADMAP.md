# Roadmap

What is done and what comes next, in order. Everything stays on free tiers.
The full history and operating notes are in [PROGRESS.md](PROGRESS.md).

## Done

- Static site on GitHub Pages at mertguney.dev; CI with link check and Lighthouse budget.
- Content in Neon Postgres, edited in the admin (Netlify), revisions, scheduled sync.
- "Ask me" assistant (Neon Function + Gemini 3.1 Flash-Lite), eval set, staging function.
- Project detail pages and blog, prerendered; sitemap.xml, robots.txt.
- Admin "Şimdi yayınla" button (`publish` function). GitHub token expires **2027-12-17**.
- GoatCounter page views (cookieless): https://mertguney.goatcounter.com
- Google Search Console: domain verified, sitemap submitted; Person structured data on the home page.
- GitHub profile website field points to mertguney.dev (LinkedIn already did).

## Next

Decided on 2026-12-18 after three independent reviews (recruiter, AI hiring manager, SEO). All three
agreed the site is technically strong but does not say clearly enough *what Mert wants, when he is
available, and how well his work performed*. So the next sprint is **clarity and evidence**, in order:

1. **Availability and target role + contact on every page** (recruiter's #1). Replace "Staj ve iş
   fırsatlarına açık" with a concrete line (role, start date, hours, İstanbul/remote, EU), clarify the
   "Now" box (last internship ended Sep 2026), and end every project page and post with a contact block
   (email, CV, LinkedIn). *Needs from Mert:* start date, hours, work mode, EU remote yes/no, target role.
2. **Real content in the home page HTML + metadata** (SEO's #1). Prerender the home page's headline,
   lead and project links into static HTML (today it is filled in by JS); absolute `og:image`,
   `og:type`, `twitter:card`, `og:url`; `WebSite` + `ProfilePage` JSON-LD, `BlogPosting` on posts,
   breadcrumbs on project pages; `lastmod` and `/blog/` in the sitemap. Then re-request indexing.
3. **Publish the first post** (all three reviewers). Optionally add one line on what changes at 100x
   the content. *Mert publishes it.*
4. **GitHub profile as a second landing page** (AI reviewer). Bio, pin Foundry RAG + portfolio repo,
   one-line repo descriptions, a short plain profile README (no badge wall or view counter), archive
   old course repos. Private repos stay private. *Needs Mert's approval.*
5. **Foundry RAG proof of work.** Eval results table (from `python -m app.evaluate`) and the
   before/after numbers from its DECISIONS.md in the README and project page; a 60–90 s screen recording
   of the inspector panel. *Mert runs the eval and records the screen.*
6. **"What I measured" on Text2SQL and Avize**, only numbers that are true and cleared to publish
   (test-question count, rough accuracy, AST-rejected queries; latency, anonymised screenshot).

Then: grow the Ask eval from 18 to ~40 cases (adversarial, TR/EN pairs) and show "how it was tested"
in the widget; per-page share images; `/en/` URLs with hreflang (only for English discoverability).
Off-site, any time: the same name and site link on Hugging Face, Kaggle, Medium/dev.to, Microsoft Learn.

## Later / maybe

- Assistant: "does this job description fit Mert?" check (paste a JD, get matching evidence).
- Delete the `askdev` staging function if it stays unused.
- Assistant: a small LLM-judge or citation check in the eval (substring checks can't catch fluent wrong answers).
- Transfer the domain before the 2027-12-17 renewal (Name.com renewal is about ₺1,215).
