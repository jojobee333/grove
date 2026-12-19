# Remaining work: course series rebuild

Follows [course-series-plan.md](./course-series-plan.md). Status as of 2026-12-19.

## Done

- Scope contract ("covers / does not cover") on all 21 courses, shown in the picker.
- Rebuilt: `architectural-styles-for-software-systems`, `python-scripting-best-practices`.
- New: `algorithms-and-data-structures-foundations`, `quant-finance-foundations`, `qualitative-research-foundations`.
- Pushed to `main`; Pages redeploys on push.

## 1. Options series (`options-trading`), not built

The old courses `options-fundamentals`, `options-strategies` and `options-automation` are unchanged except for added scope blocks. Their old vault research is archived in `vault\research\<slug>\_archive-2026-12\`. Series is currently total 3; set it to 4 once the risk course exists.

| Part | Slug | State | Next step |
|---|---|---|---|
| 1 | `options-fundamentals` | New vault research folders empty. Drafts in session `files\options-build\` (35 planned sources, 145 atoms in `atoms.mjs`, 45 fetched texts in `corpus\`) | Write source notes (fix S001 quote), then Strata stages, then Grove course |
| 2 | `options-strategies` | New vault research folders empty. 45 fetched texts in session `files\strat-build\corpus\` | Write source notes from the corpus, then Strata stages, then Grove course |
| 3 | `options-risk-and-position-sizing` | Strata research complete (28 sources, 20 claims, 152 atoms). `curriculum\` folder has empty `lessons\` and `assessments\`. Drafts in session `files\gen-risk\` (`meta.mjs`, ~130 cards in `cards.mjs`, `quizzes.mjs`) | Write 14 lessons and `build.mjs`, run it, then lint, validate, bundle |
| 4 | `options-automation` | Strata research done through analysis (33 sources) | Synthesis and output stages, then Grove course with Python code challenges |

Fetch notes: investor.gov, theocc.com, sec.gov and Cboe pages return 403 or nav-only; optionseducation.org (OIC), FINRA, Wikipedia, Alpaca, IBKR, Tradier and arXiv work.

Cross-links to restore once built: `quant-finance-trading` (`does_not_cover` and `after.next` currently null, intended `options-risk-and-position-sizing`), `options-fundamentals` prerequisites, and series `total`.

## 2. Python testing course, not built

`python-testing-and-quality-engineering` (Part 3 of `python-engineering`): Strata research complete (37 sources, 19 claims, 187 atoms), no course folder.

Plan: 16 lessons in 6 modules, ~12 code challenges, 80+ cards.

After building, restore these links, which were set to null so tests pass:
- `python-scripting-best-practices`: `does_not_cover` "advanced testing and quality gates" `covered_in`.
- `test-driven-development-in-python`: `does_not_cover` quality engineering `covered_in`, and `after.next`.
- Series `total` back to 3 in both (currently 2), and set the new course to order 3.

## 3. Verification gaps

- Scope panel not checked in a browser at desktop or phone width.
- Code-challenge expected outputs not run in the app (algorithms, quant, scripting).
- Pre-existing: 2 failing `renderQuestion` unit tests; old Playwright specs that look for `#nav-sandbox`.

## 4. Known small issues

- "Passing: undefined%" when a quiz lacks `passing_score`.
- Bundler "Code challenges" log counts files, not challenges.
- `learning-paths.json` and `adaptive-rules.json` key names differ between the skill and `validate-curriculum.mjs`.
- Card lint warnings: 41 in qualitative foundations, 14 in architectural styles.
- Skills branch `strata-grove-skills-rebuild` still needs a PR into `main`, which is 14 commits ahead of it.

## Resume steps per course

1. Strata: sources, analysis, synthesis, output (`vault\research\<slug>\`).
2. Grove: `course.json` (with `generated_at`, `category`, `tags`, `series`, `prerequisites`, `scope`), lessons, cards, assessments, code challenges.
3. `node scripts\lint-cards.mjs <slug>`, `node scripts\validate-curriculum.mjs <slug>`, `node build-bundle.mjs <slug>`.
4. `node --test tests/*.test.mjs`, then commit and push to `main`.
