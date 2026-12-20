---
name: grove-regenerate
description: Regenerate existing Grove quiz MCQs with independent blind review, validation and a scoped course bundle rebuild. Preserve the diagnostic and written responses.
---

Run at the Grove repository root with Git, Node 20+ and a fresh reviewer context.
Resolve the requested course to one curriculum directory. Ask only if ambiguous.
Default to every existing quiz-M*, quiz-CUM* and quiz-final file, including legacy
uppercase suffixes. Use exact filename suffixes for a subset. Never include pretest,
retention checks, coding challenges or essays in the rewrite. Do not start the full
course creation chain. Read sibling instructions directly by path.

1. Run `node scripts/quiz-workflow.mjs plan <slug> [suffixes...]`. Use the same
   slug and suffixes throughout. Check git status for the selected files and bundle.
   If dirty, preserve them and work in a clean isolated worktree or report the conflict.
   Inspect the lessons and confirm a tracked v3 bundle, object A–D options, letter
   keys and lesson references. Stop on unsupported schemas or missing inputs. Capture
   the baseline using ../grove-validate/SKILL.md. Existing quality failures are the
   targets of this rewrite.
2. Follow ../grove-assess/SKILL.md for the selected MCQs. Do not commit yet.
   Wait for all edits to finish. Freeze the draft before review.
   Run `node scripts/quiz-workflow.mjs options <slug> [suffixes...]` and pass only
   its output and ../grove-assess-review/SKILL.md to a fresh read-only reviewer
   without inherited conversation or keys. Collect cue-only predictions, allowing
   abstentions. Then send the output of `node scripts/quiz-workflow.mjs blind <slug> [suffixes...]`
   and collect the same reviewer's reasoned answers before revealing any keys.
   If the draft changes, discard stale predictions.
   Then give that same reviewer the file paths and source lessons for the reveal.
   If an independent agent is unavailable, use a separate Codex session. Send
   only the options packet and reviewer instructions first, then stems after
   recorded guesses, then sources after recorded answers. Use this order for
   every fresh review including repairs. Stop before bundling if incomplete.
3. Run ../grove-validate/SKILL.md on the draft. Combine review findings and check
   failures into at most one targeted repair pass. Recheck repaired files and obtain
   a fresh blind judgment on revised items. Stop with unresolved IDs and reasons if
   any check fails, review remains incomplete or the reviewer requests more changes.
4. Only after PASS, run `node scripts/quiz-workflow.mjs build <slug> [suffixes...]`.
   It compares sources with Git HEAD, runs the standard builder in a temporary folder
   and replaces only selected entries in the tracked bundle. Inspect the diff, verify
   scores with computeQuizScore from app/modules/quiz.js. For each bundled quiz,
   call computeQuizScore(quiz, Object.fromEntries(quiz.questions.filter(q =>
   q.type === "mcq").map(q => [q.id, q.correct]))) and expect score 100.
   Call computeQuizScore(quiz, {}) and expect score 0. This checks numeric
   scoring only. The separate validateQuizSchema function requires MCQ-only
   input. Report mixed-format UI behavior as untested unless exercised.
   Confirm no change to pretest, written items, mappings, index or unrelated files.
5. Return the scope, before/after cue counts, review evidence, scoring results,
   changed paths and gaps. Respect requested Git actions. By default leave the diff
   for review. Never merge, deploy or publish without an explicit request.
