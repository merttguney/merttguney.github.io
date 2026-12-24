# CLAUDE.md

Bilingual (TR/EN) static portfolio. Architecture, commands and layout are in [README.md](README.md);
what was done and why is in [docs/PROGRESS.md](docs/PROGRESS.md).

## What the site is for

A recruiter, hiring manager or possible client should quickly see what Mert does, find proof of it, and
get in touch. Judge every change against that.

## How a change is made and reviewed

1. **State the need.** Work on a branch and open a PR. Its description starts with who needs the change,
   what they can't do today, and how we will see that it worked. Run `npm run check` first.
2. **Independent review, need first.** A Claude session that did not write the change reviews the PR and
   writes in Turkish. It runs the change instead of trusting the description, and answers in this order:
   - Does it meet the stated need? Is that need real, or a guess?
   - What is missing?
   - What is more than the need calls for, and could be left out or done more simply?
   - Only then bugs: `/code-review <PR number> --comment` puts them on the lines they are about.
3. **Mert picks what to fix.** Don't fix a finding Mert has not chosen.
4. **Each bug fix comes with a test in `tests/`** that fails without the fix and passes with it. Run it
   both ways and show both results. If a unit test can't cover it (CSS, layout, workflow files), say so
   and show another before/after check.
5. **Mert merges.** A merge to `main` deploys the live site.

`sync-content.yml` works differently: it validates the content edited in the admin and commits
`apps/web/src/content/content.json` straight to `main`. Don't edit that file by hand; the next sync
overwrites it.
