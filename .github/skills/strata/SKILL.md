---
name: strata
description: >-
  Strata is a structured research workflow that guides a research project from
  first question to final report. It orchestrates the full pipeline automatically:
  intake, sourcing, analysis, synthesis, and output. Use when: starting any research
  project, running the full research workflow end-to-end, resuming a Strata project,
  or any prompt containing "research", "strata", "investigate", "study this topic",
  "look into", "find out about", or "run research on". The single entry point for
  all Strata research work.
argument-hint: "Topic to research, or 'resume [topic-slug]' to continue an existing project"
user-invokable: true
allowed-tools:
  - editFiles
  - search
  - fetch
---

# Strata — Structured research workflow

Strata is the single orchestration point for a five-phase research pipeline. It
advances a project through intake → sourcing → analysis → synthesis → output by
coordinating five specialist sub-skills, owning all `state.json` phase transitions,
and enforcing quality gates at high-risk transitions.

## Use This Skill When

- Starting any research project
- Running the full research workflow end-to-end
- Resuming a Strata project
- Any prompt containing "research", "strata", "investigate", "study this topic",
  "look into", "find out about", or "run research on"

## Not Intended For

- One-off web lookups not part of a formal research project
- Creating or modifying sub-skill configurations outside the research folder
- Producing brief summaries from a single source without multi-source evaluation
- Browsing or summarizing a single web page in isolation

## Pattern Stack

| Pattern | Role |
|---|---|
| **Orchestrator (State Machine)** | Primary meta-pattern. Owns all phase transitions and `state.json.phase` writes. Routes to sub-skills based on `state.json.phase`. |
| **Plan-and-Execute** | Drives each phase as a fixed ordered sequence with known artifact contracts at each step. |
| **Bounded Agentic RAG Loop** | Sourcing engine. Gap-identification drives retrieval. Hard cap: 5 invocations of `research-source`. |
| **Reflection** | Synthesis quality gate. Max 1 self-correction cycle before HITL halt with specific failures surfaced. |
| **Human-in-the-Loop** | Control layer at exactly 3 transitions: brief approval, sourcing→analysis, synthesis→output. |

## Inputs

| Input | Required | Type | Description |
|---|---|---|---|
| topic | Yes | string | Research topic, plain-language description, or `resume [topic-slug]` to continue an existing project. |

## Non-Negotiable Rules

1. **The orchestrator owns all `state.json` phase writes.** No sub-skill may write
   the `phase` field. Sub-skills update only their own operational fields
   (`source_counts`, `last_action`, and their artifact files).
2. The skill must verify each sub-skill file exists at its expected path before
   invoking it. If missing, the skill must halt, surface the path to the user, and
   write the error to `state.json.last_action`. The skill must not attempt to run a
   zone without its sub-skill.
3. Sourcing is capped at 5 invocations of `research-source`. The skill must track
   `sourcing_batches_done` in `state.json` after every invocation.
4. The analysis back-loop is capped at 2 fill passes per critical gap. After 2 passes
   without resolution, the skill must write the gap as an inherent limitation in
   `gaps.md` and continue — the skill must not block synthesis.
5. Synthesis self-correction is capped at 1 cycle. If the synthesis checklist fails
   a second time, the skill must halt and surface the specific failing checklist items
   to the user before continuing.
6. Structural artifact validation is required at each phase transition. File existence
   alone is insufficient — the skill must check for required content markers.
7. The skill must write `state.json` after every phase transition. The skill must not
   batch state writes to the end of a session.
8. At each HITL gate, the skill must report the concrete project state (source counts,
   gap counts, Q-number coverage) before asking the transition question.

---

## Step 0 — State Read

**Entry:** Skill invoked with a topic or `resume [topic-slug]`.
**Exit:** Phase identified and communicated to user. Next step number determined.

1. Slugify the topic if not already slugified.
2. Look for `research/[topic-slug]/state.json`.
3. Route based on the `phase` field:

| state.json result | Route |
|---|---|
| File not found | New project → Step 1 |
| `phase: "intake"` | Brief not yet approved → Step 1 |
| `phase: "sourcing"` | Resume sourcing → Step 2 |
| `phase: "analysis"` | Resume analysis → Step 3 |
| `phase: "synthesis"` | Resume synthesis → Step 4 |
| `phase: "output"` | Resume output → Step 5 |
| `phase: "complete"` | Show completion summary, ask if expansion needed |
| File found but malformed | Infer phase from output files (see Error Handling). Explain what may be lost. |

The skill must tell the user which phase is active before proceeding.

---

## Step 1 — Intake

**Entry:** `state.json` not found or `phase: "intake"`.
**Exit:** User confirms brief. Orchestrator writes `state.json → phase: "sourcing"`.

1. Verify sub-skill path: `.github/skills/research-start/SKILL.md`. If missing, halt
   and surface path. Do not attempt to run this step without the sub-skill.
2. Invoke `research-start`. Follow its instructions to create the project folder,
   write `00-intake/brief.md` and `00-intake/plan.md`, and initialize `state.json`
   with `phase: "intake"`.
3. Structural verification (both must pass before gate fires):
   - `00-intake/brief.md` exists and is non-empty.
   - `00-intake/plan.md` exists and is non-empty.

**HITL Gate 1 — Brief Approval:**
> "Does this brief capture what you need? Reply yes to begin sourcing."

Gate: explicit user confirmation required.

On confirmation, the orchestrator writes `state.json`:
- `phase: "sourcing"`
- `progress.brief_approved: true`
- `last_action: "Brief approved"`
- `next_action: "Begin sourcing"`

---

## Step 2 — Sourcing Loop

**Entry:** `state.json.phase == "sourcing"`.
**Exit:** User confirms transition to analysis. Orchestrator writes `state.json → phase: "analysis"`.

1. Verify sub-skill path: `.github/skills/research-source/SKILL.md`. If missing, halt
   and surface path.
2. Read `sourcing_batches_done` from `state.json` (default 0 if absent).
3. Loop — up to `5 − sourcing_batches_done` additional invocations:
   a. Read `02-analysis/gaps.md`. If no high-priority gaps remain and at least 1 batch
      has run, exit loop early.
   b. Invoke `research-source`. The sub-skill updates `source_counts` and may set
      `sourcing_stop_signal: true` — it must not write `phase`.
   c. After each invocation, increment `sourcing_batches_done` and write to
      `state.json`.
   d. If `state.json.sourcing_stop_signal == true`, exit loop early.

**HITL Gate 2 — Sourcing Exit:**
> "N sources collected (N active, N discarded). N high-priority gaps open, N medium.
> Continue sourcing or begin analysis? (type 'analyze')"

Gate: explicit user confirmation required.

On confirmation, the orchestrator writes `state.json`:
- `phase: "analysis"`
- `progress.sourcing_complete: true`
- `sourcing_stop_signal: false`

---

## Step 3 — Analysis

**Entry:** `state.json.phase == "analysis"`.
**Exit:** Analysis files structurally verified. Orchestrator writes `state.json → phase: "synthesis"`.

1. Verify sub-skill path: `.github/skills/research-analyze/SKILL.md`. If missing, halt
   and surface path.
2. Invoke `research-analyze`. The sub-skill writes `02-analysis/themes.md`,
   `02-analysis/contradictions.md`, and updates `02-analysis/gaps.md`. When a critical
   gap is detected, the sub-skill writes it to `state.json.open_issues` — not the user.
3. Structural verification (all must pass before continuing):
   - `02-analysis/themes.md` exists, is non-empty, and contains at least one
     `## Theme N:` heading.
   - `02-analysis/contradictions.md` exists and is non-empty.
   - `02-analysis/gaps.md` exists and is non-empty.
4. Read `state.json.open_issues` for entries with `type: "critical_gap"`.

**Step 3a — Critical Gap Fill (if critical gaps detected):**

A critical gap is a Q-number from `plan.md` with zero sources addressing it.

```
fill_passes = 0
while critical_gaps_in_open_issues AND fill_passes < 2:
    invoke research-source (focused on critical gap search terms)
    invoke research-analyze
    re-read state.json.open_issues for remaining critical gaps
    fill_passes += 1

if critical_gaps_still_exist after 2 passes:
    write gaps.md: mark each remaining critical gap as inherent limitation
    clear state.json.open_issues
    continue to synthesis — do not block
```

On completion (with or without gap resolution), the orchestrator writes `state.json`:
- `phase: "synthesis"`
- `progress.analysis_complete: true`

---

## Step 4 — Synthesis

**Entry:** `state.json.phase == "synthesis"` and Step 3 structural verification passed.
**Exit:** Synthesis checklist passes. Orchestrator writes `state.json → phase: "output"`.

1. Verify sub-skill path: `.github/skills/research-synthesize/SKILL.md`. If missing,
   halt and surface path.
2. Invoke `research-synthesize`. The sub-skill writes `03-synthesis/claims.md` and
   `03-synthesis/narrative.md`. The sub-skill must not write `phase`.
3. Structural verification (all must pass):
   - `03-synthesis/claims.md` exists, is non-empty, and contains a
     `## Claims map` section with at least one populated row.
   - `03-synthesis/narrative.md` exists and is non-empty.
   - Every Q-number from `00-intake/plan.md` appears in `claims.md`
     (answered or explicitly marked unanswered).

4. **Reflection — synthesis checklist:**
   - [ ] Every claim in `claims.md` cites at least one source by S-number.
   - [ ] Every Q-number from `plan.md` appears in the claims map.
   - [ ] Unresolved contradictions from `contradictions.md` appear in `narrative.md`.
   - [ ] `narrative.md` conclusion directly answers the research question.
   - [ ] All speculative claims are labelled.

   If checklist fails on first pass:
   - Self-correction: invoke `research-synthesize` again, supplying the specific
     failing items as focus.
   - Re-run checklist.
   - If checklist still fails after one self-correction: the skill must halt and
     surface the failures explicitly:
     > "Synthesis checklist failed twice. Specific failures: [list each item].
     > Review claims.md or narrative.md before continuing."
   - The skill must not advance phase until checklist passes or user explicitly
     overrides with stated rationale.

**HITL Gate 3 — Synthesis Exit:**
> "Synthesis complete. N claims written. N/N Q-numbers answered.
> N unresolved contradictions. Proceed to final output? (yes/no)"

Gate: explicit user confirmation required.

On confirmation, the orchestrator writes `state.json`:
- `phase: "output"`
- `progress.synthesis_complete: true`

---

## Step 5 — Output

**Entry:** `state.json.phase == "output"` and synthesis checklist passed.
**Exit:** Output files structurally verified. Orchestrator writes `state.json → phase: "complete"`.

1. Verify sub-skill path: `.github/skills/research-write/SKILL.md`. If missing, halt
   and surface path.
2. Invoke `research-write`. Calibrate depth to `brief.md` output requirements. The
   sub-skill must not write `phase`.
3. Structural verification (all must pass):
   - `04-output/summary.md` exists and is 300–500 words.
   - `04-output/report.md` exists and contains all required section headings:
     Executive Summary, Background and Context, Findings (≥1 theme section),
     Contradictions and Complications, What This Research Cannot Answer,
     Conclusions, Sources, Methodology Note.

On verification pass, the orchestrator writes `state.json`:
- `phase: "complete"`
- `progress.output_complete: true`

---

## Step 6 — Completion

**Entry:** `state.json.phase == "complete"`. Final acceptance checklist passes.
**Exit:** Summary displayed. User offered expansion options. Session appended to history.

Run the final acceptance checklist before displaying. If any item fails, return to the
responsible step and fix it before displaying the summary:

- [ ] `state.json.phase` equals `complete`
- [ ] `04-output/summary.md` exists and is 300–500 words
- [ ] `04-output/report.md` exists with all required section headings
- [ ] Every claim in `03-synthesis/claims.md` cites at least one source by S-number
- [ ] Every Q-number from `00-intake/plan.md` appears in `03-synthesis/claims.md`
- [ ] `state.json.history` has at least one entry per completed session

Display:
```
Strata research complete
────────────────────────────────────────────────
Topic:       [topic name]
Question:    [main research question]
Confidence:  high / medium / low

Sources:     N active (N web, N papers, N discarded)
Themes:      N identified
Claims:      N (N strong, N moderate, N weak/speculative)
Q coverage:  N/N questions answered
Batches:     N of 5 sourcing invocations used

Outputs:
  → research/[slug]/04-output/summary.md
  → research/[slug]/04-output/report.md

Limitations: [one sentence on the most important caveat]
────────────────────────────────────────────────
```

Then ask: "Would you like to expand any section, add more sources, or dig deeper into
a specific angle?"

Append one history entry to `state.json`.

---

## State Update Rules

The orchestrator must write `state.json` after every phase transition — never batch
state writes to the end of a session.

**Fields owned by the orchestrator (only the orchestrator writes these):**
- `phase` — current zone
- `last_updated` — today's date
- `last_action` — what just completed
- `next_action` — what comes next
- `progress` — all boolean flags
- `sourcing_batches_done` — count of `research-source` invocations this project

**Fields owned by sub-skills (sub-skills update only these):**
- `source_counts` — updated by `research-source` after each invocation
- `questions.answered` — updated by `research-synthesize`
- `open_issues` — written by `research-analyze` when critical gaps are found
- `sourcing_stop_signal` — set by `research-source` when stop conditions are met
- `history` — appended by the orchestrator at Step 6; sub-skills append their own records

---

## Inter-Skill Artifact Contracts

| Phase | Sub-skill | Must Write | Structural Check |
|---|---|---|---|
| Intake | research-start | `brief.md`, `plan.md`, `state.json` (`phase: intake` only) | Both files non-empty |
| Sourcing | research-source | source files, `index.md`, `source_counts` in state | `index.md` row count increases; `source_counts.total` increments |
| Analysis | research-analyze | `themes.md`, `contradictions.md`, `gaps.md`, `open_issues` in state | `themes.md` has ≥1 `## Theme N:` heading |
| Synthesis | research-synthesize | `claims.md` (with claims map), `narrative.md` | `## Claims map` section present; all Q-numbers from `plan.md` appear |
| Output | research-write | `summary.md` (300–500 words), `report.md` (all sections) | Word count in range; all 8 required section headings present |

---

## Error Handling

**User goes silent mid-workflow:** On next invocation, read `state.json` and resume
from the last completed step — do not restart.

**Source quality is poor:** The skill must flag it in `gaps.md`, note the limitation,
and continue. The skill must not block synthesis on imperfect sourcing.

**Research question is unanswerable:** That is a valid finding. The skill must write it
as an inherent limitation in the output and document why in `gaps.md`.

**Contradictions can't be resolved:** The skill must state this honestly in the
narrative. The skill must never pick a side without evidence.

**Sub-skill file not found at expected path:**
> "Sub-skill at [path] not found. Cannot continue this zone until the path is resolved."

The skill must record the error in `state.json.last_action` and halt the current zone.

**`state.json` is malformed or missing required fields:**
> "state.json at [path] is malformed. Attempting recovery."

The skill must infer the last valid phase from existing output files:
- `04-output/report.md` exists → set `phase: complete`
- `03-synthesis/claims.md` exists → set `phase: output`
- `02-analysis/themes.md` exists → set `phase: synthesis`
- `01-sources/index.md` has rows → set `phase: analysis`
- `00-intake/brief.md` exists → set `phase: sourcing`
- None of the above → treat as new project; explain what may be lost.

**User changes the research topic mid-workflow:**
> "You have an active project at research/[slug]. Start a new project for the new
> topic? The existing project will remain in place."

The skill must wait for explicit confirmation before proceeding.

**Synthesis checklist fails twice:** The skill must surface each specific failing
checklist item to the user. The skill must not advance phase until failures are
resolved or the user explicitly overrides with stated rationale.

**Critical gap persists after 2 fill passes:** The skill must write the gap to
`gaps.md` as an inherent limitation and continue — the skill must not block synthesis.

---

## Output Contract

Every completed Strata project produces:
1. `research/[slug]/04-output/summary.md` — 300–500 word TL;DR
2. `research/[slug]/04-output/report.md` — full structured report with all 8 required sections
3. `research/[slug]/state.json` — `phase: complete` with full history

Completion checks:
- [ ] All 3 HITL gates fired and received explicit user confirmation.
- [ ] `sourcing_batches_done` ≤ 5.
- [ ] Synthesis checklist passed (with ≤1 self-correction).
- [ ] Structural verification ran at steps 1, 3, 4, and 5.
- [ ] `state.json.phase` written by the orchestrator only at each transition.
- [ ] Final acceptance checklist passed before Step 6 summary displayed.

---

## Failure Mode Handling

| Failure | Prevention / Recovery |
|---|---|
| Sub-skill advances `phase` in `state.json` past a HITL gate | Non-Negotiable Rule 1 prevents this. If detected on resume: restore the last confirmed phase from history and re-run the gate. |
| Sourcing loop never converges on gaps | Hard cap of 5 invocations enforced by the orchestrator. After 5, the skill must proceed to the sourcing gate regardless. |
| Critical gap fill loop runs more than 2 passes | Hard cap of 2 passes. The skill must mark remaining critical gaps as inherent limitations and continue. |
| Synthesis checklist never passes | Hard cap of 1 self-correction cycle. The skill must halt with specific failures and require user input. |
| Structural artifact check fails (empty template written) | The skill must re-invoke the sub-skill rather than accepting an empty skeleton. If the second invocation also fails, the skill must halt and surface the specific check that failed. |
| Sub-skill path broken | Check path existence before each invocation. On failure: halt zone, surface path, write to `state.json.last_action`. |
| `state.json` malformed on resume | Infer phase from output files (see Error Handling). If no inference possible, treat as new project and explain what may be lost. |

---

## Anti-Patterns

- Sub-skills writing `state.json.phase`
- Validating artifact contracts by file existence alone without structural content checks
- Letting sourcing run past 5 invocations without enforcing the cap
- Allowing the analysis back-loop to run more than 2 fill passes before disclosing as limitation
- Allowing synthesis reflection to run more than 1 self-correction cycle before HITL halt
- Presenting HITL gates without the concrete project state (counts, coverage, gaps)
- Proceeding through a HITL gate without explicit user confirmation
- Batching `state.json` writes to the end of a session instead of writing after each transition
- Writing conclusions or interpretations in source files — those belong in `02-analysis/`
- Merging synthesis and output zones — `claims.md` must be complete before `report.md` is written
- Marking a project complete without running the final acceptance checklist

Always start here, every session.

Look for `research/[topic-slug]/state.json`:

- **File not found** → new project, go to Step 2
- **File found, phase = intake** → brief not yet approved, go to Step 2
- **File found, phase = sourcing** → resume sourcing, go to Step 4
- **File found, phase = analysis** → resume analysis, go to Step 5
- **File found, phase = synthesis** → resume synthesis, go to Step 6
- **File found, phase = output** → resume output writing, go to Step 7
- **File found, phase = complete** → show completion summary, ask if expansion needed

Tell the user which phase you're in before proceeding.

---

## Step 2 — Intake (invoke /research-start)

**Entry:** `state.json` not found, or `state.json` has `phase: intake`.  
**Exit:** User confirms brief in writing. `state.json` has `phase: sourcing`.

Load the `/research-start` skill from `.github/skills/research-start/SKILL.md`.
Follow its instructions exactly to:

- Create the project folder structure under `research/[topic-slug]/`
- Ask the user for brief, scope, and constraints
- Write `00-intake/brief.md` and `00-intake/plan.md`
- Initialize `state.json` with phase `intake`

**Verify (binary):** `research/[topic-slug]/00-intake/brief.md` and `00-intake/plan.md` both exist and are non-empty. If either is missing or empty, re-run the sub-skill before continuing.

**Gate:** Do not proceed to Step 3 until the user has confirmed the brief.
Ask explicitly: "Does this brief capture what you need? Reply yes to begin sourcing."

When confirmed: update `state.json` → `phase: sourcing`, `progress.brief_approved: true`.

---

## Step 3 — Sourcing loop (invoke /research-source repeatedly)

**Entry:** `state.json` has `phase: sourcing`.  
**Exit:** User confirms readiness to analyze. `state.json` has `phase: analysis`.

Load the `/research-source` skill from `.github/skills/research-source/SKILL.md`.
Follow its instructions to collect and document sources.

Run this skill in a loop:

```
while open gaps exist AND source target not met:
    invoke /research-source instructions
    update state.json source_counts after each batch
    check: are all high-priority gaps in gaps.md addressed?
```

After each sourcing batch, tell the user:
- How many sources collected so far
- Which gaps remain open
- Whether to continue sourcing or move to analysis

**Gate:** Ask the user before transitioning to analysis:
"N sources collected. N gaps still open (low priority). Continue sourcing or
begin analysis? (Type 'analyze' to proceed)"

When confirmed: update `state.json` → `phase: analysis`, `progress.sourcing_complete: true`.

---

## Step 4 — Analysis (invoke /research-analyze)

**Entry:** `state.json` has `phase: analysis`.  
**Exit:** All three analysis files verified present and non-empty. `state.json` has `phase: synthesis`.

Load the `/research-analyze` skill from `.github/skills/research-analyze/SKILL.md`.
Follow its instructions to:

- Read all source files
- Write `02-analysis/themes.md`
- Write `02-analysis/contradictions.md`
- Update `02-analysis/gaps.md`

**Verify (binary):** `02-analysis/themes.md`, `02-analysis/contradictions.md`, and `02-analysis/gaps.md` all exist and are non-empty before proceeding.

If a critical gap is found (a main Q-number with zero sources):
- Tell the user
- Loop back to Step 3 to fill the gap
- Return immediately to Step 4 upon re-entering — no additional user confirmation required to resume analysis

When analysis is complete:
Update `state.json` → `phase: synthesis`, `progress.analysis_complete: true`.

Show the user a brief analysis summary:
- N themes identified
- N contradictions found (N resolved, N unresolved)
- N gaps remaining (type and impact)

**Gate:** "Analysis complete. Proceed to synthesis? (yes/no)"

---

## Step 5 — Synthesis (invoke /research-synthesize)

**Entry:** `state.json` has `phase: synthesis` and all three analysis files exist.  
**Exit:** Synthesis quality checklist passes. `state.json` has `phase: output`.

Load the `/research-synthesize` skill from `.github/skills/research-synthesize/SKILL.md`.
Follow its instructions to:

- Write `03-synthesis/claims.md` — one claim per defensible conclusion
- Fill in the claims map — every Q-number from plan.md must appear
- Write `03-synthesis/narrative.md` — prose connecting all claims

Run the quality checklist before proceeding:
- [ ] Every claim cites at least one source
- [ ] Every Q-number appears in claims map
- [ ] Unresolved contradictions appear in narrative
- [ ] Narrative directly answers the research question

If checklist fails: fix the issue before proceeding.

When synthesis passes the checklist:
Update `state.json` → `phase: output`, `progress.synthesis_complete: true`.

**Gate:** "Synthesis complete. N claims written. Proceed to final output? (yes/no)"

---

## Step 6 — Output (invoke /research-write)

**Entry:** `state.json` has `phase: output` and synthesis checklist has passed.  
**Exit:** Both output files verified. `state.json` has `phase: complete`.

Load the `/research-write` skill from `.github/skills/research-write/SKILL.md`.
Follow its instructions to:

- Write `04-output/summary.md` — one-page TL;DR, 300-500 words
- Write `04-output/report.md` — full structured report with required sections:
  Executive Summary, Research Question & Scope, Methodology, Findings (one section per theme from `themes.md`), Contradictions & Limitations, Conclusion, Sources

Calibrate depth to `brief.md` output requirements.

**Verify (binary):** `04-output/summary.md` exists and is 300–500 words. `04-output/report.md` exists and contains all required section headings. If either fails, re-run the sub-skill before continuing.

When output is written:
Update `state.json` → `phase: complete`, `progress.output_complete: true`.

---

## Step 7 — Completion

**Entry:** Final acceptance checklist passes (see below).  
**Exit:** Summary displayed; any expansion request captured.

Show the user a final Strata project summary:

```
Strata research complete
────────────────────────────────────────
Topic:       [topic name]
Question:    [main research question]
Confidence:  high / medium / low

Sources:     N active (N web, N papers, N discarded)
Themes:      N identified
Claims:      N (N strong, N moderate, N weak/speculative)
Q coverage:  N/N questions answered

Outputs:
  → research/[slug]/04-output/summary.md
  → research/[slug]/04-output/report.md

Limitations: [one sentence on the most important caveat]
────────────────────────────────────────
```

Then ask: "Would you like to expand any section, add more sources, or dig
deeper into a specific angle?"

---

## Final acceptance checklist

Run this before displaying the Step 7 summary. All items must pass:

- [ ] `state.json` `phase` equals `complete`
- [ ] `04-output/summary.md` exists and is between 300 and 500 words
- [ ] `04-output/report.md` exists and contains all required section headings
- [ ] Every claim in `03-synthesis/claims.md` cites at least one source by ID
- [ ] Every Q-number from `00-intake/plan.md` appears in `03-synthesis/claims.md`
- [ ] `state.json` `history` has at least one entry per completed session

If any item fails: return to the responsible zone step and fix it before displaying the summary.

---

## State update rules

Update `state.json` after every step transition — not just at the end.
Fields to maintain:
- `phase` — current zone
- `last_updated` — today
- `last_action` — what just completed
- `next_action` — what comes next
- `progress` — all boolean flags
- `source_counts` — keep accurate
- `history` — append one entry per session

---

## Error handling

**User goes silent mid-workflow:** On next invocation, read `state.json` and
resume from the last completed step — do not start over.

**Source quality is poor:** Flag it in `gaps.md`, note the limitation, continue.
Do not block synthesis on imperfect sourcing — disclose instead.

**Research question turns out to be unanswerable:** That is a valid finding.
Write it as an inherent limitation in the output. Document why in `gaps.md`.

**Contradictions can't be resolved:** That is also a valid finding. State it
honestly in the narrative. Never pick a side without evidence.

**Sub-skill file not found at expected path:** Show the user: "Sub-skill at [path] not found. Cannot continue this zone until the path is resolved." Record the error in `state.json` `last_action` and halt the current zone. Do not attempt to run the zone without the sub-skill.

**state.json is malformed or missing required fields:** Show the user: "state.json at [path] is malformed. Attempting recovery." Infer the last valid phase from existing output files (e.g., if `04-output/report.md` exists, set phase = complete; if `03-synthesis/claims.md` exists, set phase = output). If no valid phase can be inferred, treat as a new project and explain what may be lost.

**User changes the research topic mid-workflow:** Treat the new topic as a new project. Ask first: "You have an active project at `research/[slug]`. Start a new project for the new topic? The existing project will remain in place." Wait for explicit confirmation before proceeding.

---

## Anti-patterns to avoid

- Writing conclusions or interpretations in source files — source files are evidence records, not analysis documents
- Skipping the brief confirmation gate — unconfirmed briefs produce misaligned reports
- Calling sub-skills out of zone order — analysis before sourcing will produce claims without source evidence
- Treating `state.json` as optional — skipping state updates causes sessions to conflict or silently restart
- Merging synthesis and output zones — `claims.md` must be complete and verified before `report.md` is written
- Marking a project complete without running the final acceptance checklist
- Writing a claim not traceable to a source ID — all claims must link to evidence; speculation is not a claim
- Proceeding through a user gate without receiving explicit user confirmation
