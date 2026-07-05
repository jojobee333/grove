---
name: grove-course-orchestrator
description: >
  Orchestrate the automated Strata → grove pipeline to generate complete courses from confirmed learning goals.
  Coordinates research, mapping, content generation, bundle assembly, and approval in sequence with quality gates.
argument-hint: 'Confirmed learning goal, optional learner profile (goal, background, time available)'
---

# Grove Course Orchestrator

## Purpose

Automate the end-to-end Strata → Grove pipeline. Takes a confirmed learning goal, runs Strata research, generates a course outline, produces lessons/cards/assessments, assembles the bundle, and gates approval before marking as ready.

Contract: confirmed learning goal → research validation → course structure → content generation → bundle assembly → HITL approval → complete course bundle.

**This skill is NOT for:**
- Creating individual course components in isolation (use grove-lessons, grove-cards, grove-assess directly).
- Researching without generating a course (use the Strata skill standalone).
- Modifying existing courses (use domain-specific skills for course editing).

---

## Use This Skill When

Trigger on any of these phrases or situations:
- "Generate a course for [topic]"
- "Run the grove pipeline"
- "Turn this research into a course"
- "Create a learning path for [goal]"
- "Automate course creation from research"

---

## Inputs

| Input | Required | Type | Description |
| --- | --- | --- | --- |
| learning_goal | Yes | string | The confirmed learning goal statement (what the learner wants to master). |
| learner_background | No | string | Optional context about the learner's current knowledge level. |
| time_available | No | string | Optional time budget for completion (e.g., "2 weeks", "30 hours"). |
| research_budget_minutes | No | integer | Research phase time budget. Defaults to 45 minutes. |

---

## Non-Negotiable Rules

- The skill must not proceed past Phase 1 until Strata research produces at least 5 claims. If fewer than 5 claims are produced, the skill must halt, log the error to the generation log, and return a failure status with the message "Insufficient research depth — minimum 5 claims required."
- The skill must validate the course outline structure after Phase 2. If the outline contains fewer than 3 or more than 8 modules, the skill must attempt one regeneration of the outline. If the regenerated outline still fails validation, the skill must halt and return a failure status with the message "Course structure invalid after retry — module count must be 3-8."
- Every module in the outline must contain at least 1 lesson. If any module has 0 lessons after Phase 2 validation, the skill must halt and return a failure status with the message "Outline validation failed — all modules must contain at least one lesson."
- The skill must run grove-lessons, grove-cards, and grove-assess in strict sequence. grove-cards must not start until grove-lessons completes successfully. grove-assess must not start until both prior agents complete successfully.
- **After Phase 3 content generation, the skill must invoke `../grove-lessons/agents/scaffolding-auditor.md` on the complete course. If HIGH-severity scaffolding violations are detected (concepts used before definition), the skill must halt, log violations to `scaffolding-violations.log`, and return a failure status with the message "Scaffolding violations detected — concepts used before definition. See scaffolding-violations.log for details."**
- After Phase 3 content generation, the skill must validate that the card count is at least 3 times the lesson count. If this ratio fails, the skill must halt, log the gap, and return a failure status with the message "Flashcard coverage insufficient — card count must be ≥3× lesson count."
- The skill must validate that at least one assessment file exists for each module after Phase 3. If any module lacks an assessment, the skill must halt and return a failure status with the message "Assessment coverage incomplete — all modules must have an assessment file."
- The skill must preserve all intermediate artifacts (research output, outline, lessons, cards, assessments) even if a later phase fails. The skill must not delete or overwrite artifacts from prior successful phases.
- The skill must run build-bundle.mjs after Phase 3 content validation passes. If the bundle script exits with a non-zero status, the skill must halt, preserve all artifacts, and return a failure status with the bundle script's stderr content.
- The skill must present a course summary and the first lesson preview to the user in Phase 5 and must not mark the course as "ready to load" until the user explicitly approves or the user issues a "skip approval" command.
- The skill must log every agent invocation (Strata, grove-map, grove-lessons, grove-cards, grove-assess) with a timestamp, agent name, and success/failure status to `grove-orchestrator.log` in the current working directory.
- The skill must use the Orchestrator + Plan-and-Execute + Reflection pattern stack. Reflection checkpoints are mandatory after Phase 1 (research validation), Phase 2 (outline validation), and Phase 3 (content validation). The skill must not skip any reflection checkpoint.

---

## Workflow

### Phase 1 — Research

**Entry:** User has provided a confirmed learning goal.  
**Exit:** Strata research completed AND at least 5 claims exist in the research output.

**Pattern:** Plan-and-Execute with Reflection checkpoint.

Actions:
1. Invoke the Strata skill with the learning goal as the research question.
2. Set the research time budget to `research_budget_minutes` (default: 45).
3. Wait for Strata to complete and produce the research deliverables (claims, narrative, sources).
4. **Reflection checkpoint:** Count the claims in the Strata output. If fewer than 5 claims exist, log the failure and return status "insufficient_research_depth". Do not proceed to Phase 2.
5. Log the Strata invocation timestamp, success status, and claim count to `grove-orchestrator.log`.

**Failure handling:** If Strata fails to run or exits with an error, preserve all partial research artifacts, log the error message, and return status "research_failed" with the error detail.

---

### Phase 2 — Course Mapping

**Entry:** Phase 1 exit condition met (research validated with ≥5 claims).  
**Exit:** Course outline created AND outline passes structure validation (3-8 modules, all modules have ≥1 lesson).

**Pattern:** Plan-and-Execute with Reflection checkpoint and one bounded retry.

Actions:
1. Invoke grove-map with the Strata claims and narrative as input.
2. Wait for grove-map to produce the course outline (modules, lessons, learning objectives).
3. **Reflection checkpoint:** Validate outline structure:
   - Count modules. Must be 3-8 inclusive.
   - For each module, count lessons. All modules must have ≥1 lesson.
4. If validation fails, log the failure reason and attempt one outline regeneration by invoking grove-map again with a note to adjust module count or lesson distribution.
5. Re-validate the regenerated outline. If it still fails, log the failure and return status "invalid_course_structure". Do not proceed to Phase 3.
6. Log the grove-map invocation timestamp, success status, module count, and total lesson count to `grove-orchestrator.log`.

**Failure handling:** If grove-map fails to run or the outline file is missing after invocation, preserve all artifacts, log the error, and return status "mapping_failed".

---

### Phase 3 — Content Generation

**Entry:** Phase 2 exit condition met (validated course outline exists).  
**Exit:** All content files exist (lessons, cards, assessments) AND validation passes (card count ≥3× lesson count, assessments present for all modules).

**Pattern:** Plan-and-Execute (sequential agent invocation) with Reflection checkpoint.

Actions:
1. Invoke grove-lessons with the course outline as input. Wait for completion.
2. Log the grove-lessons invocation timestamp and success status.
3. Invoke grove-cards with the Strata claims and lesson content as input. Wait for completion.
4. Log the grove-cards invocation timestamp and success status.
5. Invoke grove-assess with the outline and lesson content as input. Wait for completion.
6. Log the grove-assess invocation timestamp and success status.
7. **Reflection checkpoint — Prerequisite Scaffolding Audit:** Invoke `../grove-lessons/agents/scaffolding-auditor.md` on the complete course to detect concept-before-definition violations.
   - Pass: `course_slug: [current course]`, `lesson_id: null` (audit all lessons), `strictness: medium`, `auto_fix: false`
   - If HIGH-severity violations exist, log them to `scaffolding-violations.log` and return status "scaffolding_violations_detected". Do not proceed to Phase 4.
   - If MEDIUM-severity violations exist, log them as warnings but allow the pipeline to continue.
   - If no violations, proceed to content coverage validation.
8. **Reflection checkpoint — Content Coverage Validation:**
   - Count lesson files. Count card entries in cards.json. Verify card count ≥ (lesson count × 3).
   - For each module in the outline, verify that an assessment file exists (e.g., `quiz-M1.json`).
9. If any validation rule fails, log the specific gap and return the appropriate failure status ("insufficient_card_coverage" or "missing_assessments"). Do not proceed to Phase 4.

**Failure handling:** If any content generation agent (lessons, cards, assess) fails mid-execution, preserve all completed artifacts, log which agent failed and the error message, and return status "content_generation_incomplete" with the agent name.

---

### Phase 4 — Bundle Assembly

**Entry:** Phase 3 exit condition met (all content validated).  
**Exit:** bundle.json file exists AND build-bundle.mjs exits with status 0.

**Pattern:** Plan-and-Execute.

Actions:
1. Run `node build-bundle.mjs` in the course project directory.
2. Capture stdout and stderr from the script.
3. Check the exit code. If non-zero, log stderr content and return status "bundle_assembly_failed" with the stderr detail. Do not proceed to Phase 5.
4. Verify that `bundle.json` exists in the expected output path.
5. Log the bundle assembly timestamp and success status to `grove-orchestrator.log`.

**Failure handling:** If the bundle script is missing or cannot be executed, log the error and return status "bundle_script_missing".

---

### Phase 5 — HITL Approval

**Entry:** Phase 4 exit condition met (bundle.json exists).  
**Exit:** User has explicitly approved the course OR user issued "skip approval".

**Pattern:** Human-in-the-Loop.

Actions:
1. Load `bundle.json` and extract the course summary:
   - Total module count
   - Total lesson count
   - Total flashcard count
   - Estimated completion time (if present in the bundle)
2. Load the content of the first lesson (Module 1, Lesson 1).
3. Present to the user:
   - Course title and summary statistics
   - First lesson content preview (first 500 characters or full lesson if shorter)
   - Prompt: "Does this course meet your learning goal? Reply 'approve' to mark it ready, or provide feedback for revision."
4. Wait for user response.
5. If user approves: proceed to Phase 6.
6. If user says "skip approval": log the skip, proceed to Phase 6.
7. If user provides revision feedback: log the feedback and return status "awaiting_revision" with the user's message. Do not mark the course as ready.

**Failure handling:** If bundle.json cannot be loaded or parsed, log the error and return status "bundle_unreadable".

---

### Phase 6 — Completion

**Entry:** Phase 5 exit condition met (user approval received or skipped).  
**Exit:** Course marked as "ready to load" AND final summary logged.

**Pattern:** Plan-and-Execute.

Actions:
1. Write a completion marker file `course-ready.flag` to the course directory with the timestamp and approval status.
2. Log the final completion timestamp, total pipeline duration, and success status to `grove-orchestrator.log`.
3. Return the course summary to the user:
   - Course title
   - Module count, lesson count, card count
   - Bundle file path
   - Status: "ready to load"
4. Suggest next action: "Load this course in the Grove app by importing `bundle.json`."

**Failure handling:** If the completion marker cannot be written, log a warning but still return the success summary to the user.

---

## Output Contract

Required final deliverables:
1. Research artifacts from Strata (claims, narrative, sources) preserved in the research output directory.
2. Course outline from grove-map preserved in the project directory.
3. Lesson content files (markdown) for all lessons in all modules.
4. Flashcard deck (cards.json) with card count ≥3× lesson count.
5. Assessment files (quiz-M*.json) for all modules.
6. bundle.json file containing the complete course bundle.
7. course-ready.flag file with timestamp and approval status (only if Phase 6 reached).
8. grove-orchestrator.log file with all agent invocation timestamps and statuses.
9. Course summary returned to the user with module count, lesson count, card count, bundle path, and status.

The skill is complete when ALL of the following are true:
- [ ] Research phase produced ≥5 claims and passed validation.
- [ ] Course outline has 3-8 modules and all modules have ≥1 lesson.
- [ ] All content generation agents (lessons, cards, assess) completed successfully.
- [ ] Card count ≥ (lesson count × 3).
- [ ] Assessment files exist for all modules.
- [ ] bundle.json exists and build-bundle.mjs exited with status 0.
- [ ] User approved the course OR user explicitly skipped approval.
- [ ] course-ready.flag exists in the project directory.
- [ ] grove-orchestrator.log contains all agent invocation records.

---

## Failure Mode Handling

| Failure | Prevention / Recovery |
| --- | --- |
| Strata research produces fewer than 5 claims | Halt before Phase 2. Log "insufficient_research_depth" and return failure status. Suggest rerunning Strata with a refined research question. |
| Course outline has <3 or >8 modules after mapping | Attempt one regeneration with adjusted parameters. If retry fails, halt and return "invalid_course_structure". Preserve the failed outline for debugging. |
| Any module in the outline has 0 lessons | Halt before Phase 3. Return "invalid_course_structure" with the module name. Suggest manual outline correction. |
| grove-lessons, grove-cards, or grove-assess fails mid-execution | Preserve all completed artifacts. Log which agent failed and the error message. Return "content_generation_incomplete" with agent name. Suggest rerunning the failed agent. |
| HIGH-severity scaffolding violations detected after content generation | Halt before Phase 4. Return "scaffolding_violations_detected" with violation details. Log violations to `scaffolding-violations.log`. Suggest reviewing and fixing lessons with inline definitions or glossary sections. |
| Card count is less than 3× lesson count after content generation | Halt before Phase 4. Return "insufficient_card_coverage" with actual ratio. Suggest invoking grove-cards again with explicit card count target. |
| Assessment files missing for one or more modules | Halt before Phase 4. Return "missing_assessments" with the list of modules lacking assessments. Suggest invoking grove-assess again for the missing modules. |
| build-bundle.mjs exits with non-zero status | Preserve all artifacts. Return "bundle_assembly_failed" with stderr content. Suggest checking bundle script logs and course file structure. |
| bundle.json is missing or unreadable after bundle assembly | Halt before Phase 5. Return "bundle_unreadable". Suggest manual inspection of build-bundle.mjs output. |
| User requests revisions during HITL approval | Log the revision request. Return "awaiting_revision" with user feedback. Do not mark course as ready. Suggest addressing feedback and rerunning the pipeline. |
| Intermediate artifacts are accidentally deleted mid-pipeline | Cannot recover. Return "artifact_loss" and halt. Preserve grove-orchestrator.log to identify which phase succeeded before loss. |

---

## Anti-Patterns

- Starting grove-cards or grove-assess before grove-lessons completes successfully.
- Deleting intermediate artifacts (research, outline, lessons, cards) even when a later phase fails.
- Proceeding to Phase 3 when the outline has fewer than 3 or more than 8 modules.
- Marking the course as "ready to load" without user approval or explicit skip command.
- Skipping reflection checkpoints after Phase 1, 2, or 3.
- Running content generation agents in parallel instead of strict sequence.
- Overwriting grove-orchestrator.log on each run instead of appending.
- Allowing the pipeline to continue when card count is less than 3× lesson count.
- Failing silently when build-bundle.mjs exits with a non-zero status.
- Presenting a course summary to the user without validating that bundle.json exists and is readable.

---

## Examples

### Example 1 — Happy Path

**User:** "Generate a course for mastering TypeScript generics."

**Phase 1:**
- Strata research runs for 45 minutes.
- Research output: 8 claims about TypeScript generics, narrative, 12 sources.
- Validation: 8 claims ≥ 5 → pass.

**Phase 2:**
- grove-map generates outline: 4 modules, 12 lessons total.
- Validation: 4 modules in range [3,8] → pass. All modules have ≥1 lesson → pass.

**Phase 3:**
- grove-lessons produces 12 lesson markdown files.
- grove-cards produces cards.json with 38 flashcards.
- grove-assess produces 4 quiz files (quiz-M1.json, quiz-M2.json, quiz-M3.json, quiz-M4.json).
- Validation: 38 cards ≥ (12 lessons × 3 = 36) → pass. All 4 modules have assessments → pass.

**Phase 4:**
- build-bundle.mjs runs successfully, exits 0.
- bundle.json created.

**Phase 5:**
- Summary presented: "TypeScript Generics Mastery — 4 modules, 12 lessons, 38 flashcards."
- First lesson preview shown.
- User replies: "approve"

**Phase 6:**
- course-ready.flag written.
- Summary returned: "Course ready to load. Import bundle.json in Grove app."

**Status:** success

---

### Example 2 — Failure / Edge Case (insufficient research)

**User:** "Generate a course for learning Rust ownership."

**Phase 1:**
- Strata research runs but produces only 3 claims (research question too narrow or sources limited).
- Validation: 3 claims < 5 → fail.
- Log entry: "2026-06-09 14:32:15 | strata | failed | claim_count=3"
- Status returned: "insufficient_research_depth"
- Message: "Research phase did not produce enough claims (minimum 5 required). Refine your research question and rerun Strata."

**Pipeline halted. No Phase 2 executed.**

**Status:** insufficient_research_depth

---

### Example 3 — Failure / Edge Case (card coverage insufficient)

**User:** "Generate a course for understanding quantum computing basics."

**Phase 1:**
- Strata research: 7 claims → pass.

**Phase 2:**
- grove-map outline: 3 modules, 9 lessons → pass.

**Phase 3:**
- grove-lessons: 9 lessons created.
- grove-cards: only 20 flashcards created (should be ≥27).
- Validation: 20 cards < (9 × 3 = 27) → fail.
- Log entry: "2026-06-09 15:45:22 | grove-cards | success | card_count=20 | lesson_count=9 | ratio_check=fail"
- Status returned: "insufficient_card_coverage"
- Message: "Flashcard count (20) is below required minimum (27). Rerun grove-cards with explicit card count target."

**Pipeline halted. Phase 4 not executed.**

**Status:** insufficient_card_coverage
