# Course series and scope plan

Goal: make weaker generated courses stronger by (1) stating what every course covers and does not cover, and (2) rebuilding thin courses as series of narrow, deep parts.

## Why

Measured from `curriculum/index.json` (lessons / cards):

| Group | Courses | Finding |
|---|---|---|
| Thin | Options Fundamentals (12 / 40), Options Strategies (12 / 30), Options Automation (12 / 24), Architectural Styles (7 lessons), Qualitative Analysis (6 lessons) | Too little depth for the topic |
| Uneven | Python Scripting (13 / 69), Coding Algorithms (36 / 68) | Breadth without matching practice material |
| Current | TDD in Python, GitHub Copilot governance | Built with the rebuilt Strata and Grove pipeline: outcomes, knowledge prerequisites, code challenges |

Most courses predate the rebuilt pipeline.

## Phase 1: Scope contract for every course

Add a `scope` object to each `course.json`, copy it into `curriculum/index.json` via `build-bundle.mjs`, and show it on the course card before opening.

```json
"scope": {
  "level": "beginner | intermediate | advanced",
  "estimated_hours": 12,
  "covers": ["5-8 concrete outcomes"],
  "does_not_cover": [
    { "topic": "Position sizing", "covered_in": "options-risk-and-sizing" },
    { "topic": "Tax treatment", "covered_in": null }
  ],
  "assumes": ["Prior knowledge, plus prerequisite course slugs"],
  "after": { "outcome": "What you can do afterwards", "next": "next-course-slug" }
}
```

Work items:
1. Define the schema in `skills/grove-map/references/course-structure.md` and make it a required step in `skills/grove/SKILL.md`.
2. Update `build-bundle.mjs` to copy `scope` into the index entry.
3. Picker UI: a "What's covered / What's not" panel on each card or detail view (accessible, keyboard operable, works at phone width).
4. Backfill `scope` for all 18 existing courses from their current content.
5. Tests in `tests/course-relations.test.mjs` or a new file:
   - every `covered_in` slug exists;
   - every course has `covers` and `does_not_cover` entries;
   - flag an exclusion with `covered_in: null` as a known gap, listed in one report.

Phase 1 touches all 18 courses without rebuilding any.

## Phase 2: Rebuild weak courses as series

Each part is narrow and deep, and each part's scope contract points to its neighbours. Rebuild through Strata (research) then Grove (course), per course.

| Series | Parts | Notes |
|---|---|---|
| Options trading | Fundamentals → Strategies → Automation (rebuilt), plus a new Risk and position sizing part | Fundamentals to about 60+ cards. Highest priority: thinnest, clearest dependencies |
| Architecture | Styles → Low-level patterns → Enterprise patterns → Meridian | Scope lines must stop the parts overlapping |
| Python | Scripting → TDD → Testing and quality | Algorithms could split into Foundations and Interview patterns |
| Quant and Qualitative | Add a foundations part before each | Both currently read as one-shot surveys |

For each rebuilt part:
- fresh Strata research with sources, atoms and claims;
- Grove course with outcomes, code challenges where relevant, and a scope contract;
- series, prerequisites, category and tags set in `course.json`;
- `node build-bundle.mjs <slug>`, then unit tests and a browser check.

## Order

1. Phase 1 (scope contract), all 18 courses.
2. Options trading series.
3. Architecture series.
4. Python series.
5. Quant and Qualitative foundations.

## Done when

- Every course shows covers, does-not-cover, assumes and level before it is opened.
- No exclusion points to a missing course; known gaps are listed explicitly.
- Rebuilt courses meet the current pipeline standard (outcomes, scoped cards, validated bundle).
- Tests and the Pages deployment pass.

## Open question

Which courses feel weakest to you? The rebuild order above can be reweighted toward the ones you actually use.
