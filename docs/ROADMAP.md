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

1. **Publish the first post**: "Why I removed retrieval…" is a draft in the admin. Mert publishes it.
2. **Images and numbers on project pages**: admin image field (images live in the repo).
   Needed from Mert: Avize chat screenshot, Foundry inspector panel, a confidential-safe Text2SQL
   architecture drawing, and usage or latency numbers where they exist.
3. **Share images**: an Open Graph card per page (title on the site's style), generated at build time,
   so LinkedIn posts of a project or post show their own card.

## Later / maybe

- Assistant: "does this job description fit Mert?" check (paste a JD, get matching evidence).
- Delete the `askdev` staging function if it stays unused.
- Transfer the domain before the 2027-12-17 renewal (Name.com renewal is about ₺1,215).
