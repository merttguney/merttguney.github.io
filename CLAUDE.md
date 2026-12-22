# CLAUDE.md

Bilingual (TR/EN) static portfolio. Architecture, commands and layout are in [README.md](README.md);
what was done and why is in [docs/PROGRESS.md](docs/PROGRESS.md).

## How a change reaches main

A merge to `main` deploys the live site, so every code change takes these steps:

1. **Branch and PR.** Never push code to `main`. Run `npm run check` before opening the PR.
2. **Independent review.** A Claude session that did not write the change reviews the PR with
   `/code-review <PR number> --comment`. Findings go on the lines they are about, in Turkish, each saying
   what breaks and when. The reviewer changes no code.
3. **Mert picks what to fix.** Don't fix a finding Mert has not chosen.
4. **Each fix comes with a test in `tests/`** that fails without the fix and passes with it. Run it both
   ways and put both results in the reply to the finding. If a unit test can't cover it (CSS, layout,
   workflow files), say so and show another before/after check.
5. **Mert merges**, once the `Typecheck, validate, build, links, Lighthouse` check is green. Never merge,
   turn on auto-merge, or skip or weaken a test to get there.

The one exception is `sync-content.yml`: it validates the content edited in the admin and commits
`apps/web/src/content/content.json` straight to `main`. Don't edit that file by hand; the next sync
overwrites it.
