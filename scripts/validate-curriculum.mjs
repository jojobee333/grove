#!/usr/bin/env node
/**
 * Grove Curriculum Validator
 * Validates a curriculum folder against the v3 schema contract.
 *
 * Usage:
 *   node scripts/validate-curriculum.mjs <slug>
 *   node scripts/validate-curriculum.mjs python-scripting-best-practices
 */

import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, resolve } from 'path';
import { homedir } from 'os';

const args = process.argv.slice(2);
const flagArgs = args.filter(a => a.startsWith('--'));
const slug = args.find(a => !a.startsWith('--'));
const atomsFlag = flagArgs.find(a => a.startsWith('--atoms='))?.slice('--atoms='.length);
const noAtoms = flagArgs.includes('--no-atoms');
if (!slug) {
  console.error('Usage: node scripts/validate-curriculum.mjs <course-slug>');
  process.exit(1);
}

const base = resolve(`curriculum/${slug}`);
if (!existsSync(base)) {
  console.error(`Course not found: curriculum/${slug}`);
  process.exit(1);
}

console.log(`\nValidating curriculum: ${slug}`);
console.log('─'.repeat(50));

function readJSON(path) {
  if (!existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (e) {
    console.error(`  ✗ Failed to parse ${path.replace(base, slug)}: ${e.message}`);
    errorCount++;
    return null;
  }
}

let errorCount = 0;
let warnCount = 0;

function err(msg) { console.error(`  ✗ ${msg}`); errorCount++; }
function warn(msg) { console.warn(`  ⚠ ${msg}`); warnCount++; }
function ok(msg) { console.log(`  ✓ ${msg}`); }

// ── Load artifacts ──────────────────────────────────────────────────────────
const course = readJSON(join(base, 'course.json'));
if (!course) { console.error('\n❌ course.json missing or unparseable — cannot continue.'); process.exit(1); }

const cardsData     = readJSON(join(base, 'cards.json'));
const conceptsData  = readJSON(join(base, 'concepts.json'));
const adaptiveRules = readJSON(join(base, 'adaptive-rules.json'));
const learningPaths = readJSON(join(base, 'learning-paths.json'));
const applicationsData = readJSON(join(base, 'applications.json'));

// ── Build lookup sets ───────────────────────────────────────────────────────
const allLessons = {};
for (const m of course.modules ?? []) {
  for (const l of m.lessons ?? []) {
    if (!l.id) { err(`lesson missing id in module ${m.id}`); continue; }
    allLessons[l.id] = l;
  }
}
const allConceptIds = new Set((conceptsData?.concepts ?? []).map(c => c.id));
const hasConceptGraph = allConceptIds.size > 0;
const cards = cardsData?.cards ?? [];
const allCardIds = new Set(cards.map(c => c.id));

// ── Validate course.json ────────────────────────────────────────────────────
console.log('\ncourse.json');

for (const [lid, l] of Object.entries(allLessons)) {
  // v3 required fields
  if (!Array.isArray(l.teaches_concepts))
    warn(`${lid}: teaches_concepts missing — add [] if none`);
  if (l.mastery_threshold === undefined)
    warn(`${lid}: mastery_threshold missing`);
  if (l.difficulty === undefined)
    warn(`${lid}: difficulty missing`);
  if (l.unlock_rule === undefined)
    warn(`${lid}: unlock_rule missing`);

  // review_after_days must be an array if present
  if (l.review_after_days !== undefined && !Array.isArray(l.review_after_days))
    err(`${lid}: review_after_days must be an array`);

  // mastery_threshold range
  if (l.mastery_threshold !== undefined &&
      (typeof l.mastery_threshold !== 'number' || l.mastery_threshold < 0 || l.mastery_threshold > 1))
    err(`${lid}: mastery_threshold must be a number between 0 and 1`);

  // difficulty range
  if (l.difficulty !== undefined &&
      (typeof l.difficulty !== 'number' || l.difficulty < 1 || l.difficulty > 5))
    err(`${lid}: difficulty must be an integer between 1 and 5`);

  // prerequisite cross-references
  for (const prereq of l.prerequisites ?? []) {
    if (!allLessons[prereq])
      err(`${lid}: prerequisite "${prereq}" does not exist`);
  }

  // concept cross-references (only when concept graph exists)
  if (hasConceptGraph) {
    for (const cid of [...(l.teaches_concepts ?? []), ...(l.reinforces_concepts ?? [])]) {
      if (!allConceptIds.has(cid))
        err(`${lid}: concept "${cid}" not found in concepts.json`);
    }
  }
}
ok(`${Object.keys(allLessons).length} lessons checked`);

// ── Validate concepts.json ──────────────────────────────────────────────────
if (!conceptsData) {
  warn('concepts.json missing — adaptive concept tracking disabled');
} else {
  console.log('\nconcepts.json');
  for (const c of conceptsData.concepts ?? []) {
    if (!c.id) { err('concept missing id'); continue; }
    for (const dep of c.depends_on ?? []) {
      if (!allConceptIds.has(dep))
        err(`concept "${c.id}": depends_on "${dep}" does not exist`);
    }
    for (const lid of [...(c.introduced_in ?? []), ...(c.reinforced_in ?? [])]) {
      if (!allLessons[lid])
        err(`concept "${c.id}": lesson "${lid}" does not exist`);
    }
  }
  ok(`${allConceptIds.size} concepts checked`);
}

// ── Validate cards.json ─────────────────────────────────────────────────────
console.log('\ncards.json');
for (const card of cards) {
  if (!card.id) { err('card missing id'); continue; }
  if (card.lesson && !allLessons[card.lesson])
    err(`${card.id}: lesson "${card.lesson}" does not exist`);
  if (hasConceptGraph) {
    for (const cid of card.concepts ?? []) {
      if (!allConceptIds.has(cid))
        err(`${card.id}: concept "${cid}" not found in concepts.json`);
    }
  }
  for (const lid of card.remediation_lesson_ids ?? []) {
    if (!allLessons[lid])
      err(`${card.id}: remediation_lesson_id "${lid}" does not exist`);
  }
}
ok(`${cards.length} cards checked`);

// ── Validate assessments ────────────────────────────────────────────────────
const assessmentsDir = join(base, 'assessments');
if (existsSync(assessmentsDir)) {
  console.log('\nassessments/');
  const files = readdirSync(assessmentsDir).filter(f => f.endsWith('.json'));
  let totalQuestions = 0;
  let totalChallenges = 0;
  for (const file of files) {
    const data = readJSON(join(assessmentsDir, file));
    if (!data) continue;

    // Handle code challenges
    if (file.match(/code-challenge-/i)) {
      for (const challenge of data.challenges ?? []) {
        if (!challenge.id) { err(`${file}: challenge missing id`); continue; }
        totalChallenges++;
        if (challenge.language && !['python', 'javascript', 'rust'].includes(challenge.language))
          err(`${file}/${challenge.id}: language must be "python", "javascript", or "rust"`);
        if (!Array.isArray(challenge.test_cases) || challenge.test_cases.length === 0)
          err(`${file}/${challenge.id}: must have at least one test case`);
        for (const tc of challenge.test_cases ?? []) {
          if (!tc.name || !tc.input || !tc.expected_output || !tc.visibility)
            err(`${file}/${challenge.id}: test case missing required fields`);
        }
        if (!challenge.starter_code && !challenge.solution_template)
          err(`${file}/${challenge.id}: must have starter_code or solution_template`);
        if (hasConceptGraph) {
          for (const cid of challenge.concepts ?? []) {
            if (!allConceptIds.has(cid))
              err(`${file}/${challenge.id}: concept "${cid}" not found in concepts.json`);
          }
        }
        if (challenge.lesson_ref && !allLessons[challenge.lesson_ref])
          err(`${file}/${challenge.id}: lesson_ref "${challenge.lesson_ref}" does not exist`);
        for (const lid of challenge.remediation_lesson_ids ?? []) {
          if (!allLessons[lid])
            err(`${file}/${challenge.id}: remediation_lesson_id "${lid}" does not exist`);
        }
      }
      continue;
    }

    // Handle regular questions
    for (const q of data.questions ?? []) {
      if (!q.id) { err(`${file}: question missing id`); continue; }
      totalQuestions++;
      if (hasConceptGraph) {
        for (const cid of q.concepts ?? []) {
          if (!allConceptIds.has(cid))
            err(`${file}/${q.id}: concept "${cid}" not found in concepts.json`);
        }
      }
      for (const lid of q.remediation_lesson_ids ?? []) {
        if (!allLessons[lid])
          err(`${file}/${q.id}: remediation_lesson_id "${lid}" does not exist`);
      }
      for (const cid of q.remediation_card_ids ?? []) {
        if (!allCardIds.has(cid))
          err(`${file}/${q.id}: remediation_card_id "${cid}" does not exist`);
      }
    }
  }
  if (totalChallenges > 0) {
    ok(`${totalQuestions} questions and ${totalChallenges} code challenges across ${files.length} assessment files checked`);
  } else {
    ok(`${totalQuestions} questions across ${files.length} assessment files checked`);
  }
}

// ── Validate applications.json ─────────────────────────────────────────────
if (applicationsData) {
  console.log('\napplications.json');
  const moduleIds = new Set((course.modules ?? []).map(module => module.id));
  for (const application of applicationsData.applications ?? []) {
    if (!application.id) { err('application missing id'); continue; }
    if (!moduleIds.has(application.module))
      err(`${application.id}: module "${application.module}" does not exist`);
    if (!application.title) err(`${application.id}: title missing`);
    if (!application.summary) err(`${application.id}: summary missing`);
    if (!application.prompt) err(`${application.id}: prompt missing`);
    if (!application.deliverable) err(`${application.id}: deliverable missing`);
    if (application.type && !['project', 'implementation', 'workflow', 'artifact'].includes(application.type))
      err(`${application.id}: invalid type`);
    if (application.difficulty !== undefined && (typeof application.difficulty !== 'number' || application.difficulty < 1 || application.difficulty > 5))
      err(`${application.id}: difficulty must be between 1 and 5`);
    if (application.estimated_minutes !== undefined && (typeof application.estimated_minutes !== 'number' || application.estimated_minutes < 1))
      err(`${application.id}: estimated_minutes must be positive`);
    for (const lid of application.lesson_refs ?? []) {
      if (!allLessons[lid])
        err(`${application.id}: lesson_ref "${lid}" does not exist`);
    }
    if (hasConceptGraph) {
      for (const cid of application.concepts ?? []) {
        if (!allConceptIds.has(cid))
          err(`${application.id}: concept "${cid}" not found in concepts.json`);
      }
    }
  }
  ok(`${applicationsData.applications?.length ?? 0} practical applications checked`);
}

// ── Validate learning-paths.json ────────────────────────────────────────────
if (!learningPaths) {
  warn('learning-paths.json missing — multi-path support disabled');
} else {
  console.log('\nlearning-paths.json');
  for (const path of learningPaths.paths ?? []) {
    if (!path.id) { err('path missing id'); continue; }
    for (const lid of path.sequence ?? []) {
      if (!allLessons[lid])
        err(`path "${path.id}": lesson "${lid}" does not exist`);
    }
  }
  ok(`${learningPaths.paths?.length ?? 0} paths checked`);
}

// ── Validate adaptive-rules.json ────────────────────────────────────────────
if (!adaptiveRules) {
  warn('adaptive-rules.json missing — default pacing will be used');
} else {
  console.log('\nadaptive-rules.json');
  const thresh = adaptiveRules.progression_rules?.unlock_next_lesson_if_mastery_above;
  if (thresh !== undefined && (typeof thresh !== 'number' || thresh < 0 || thresh > 1))
    err('progression_rules.unlock_next_lesson_if_mastery_above must be a number between 0 and 1');
  const intervals = adaptiveRules.review_policy?.default_intervals_days;
  if (intervals !== undefined && !Array.isArray(intervals))
    err('review_policy.default_intervals_days must be an array');
  const maxReviews = adaptiveRules.review_policy?.max_daily_reviews;
  if (maxReviews !== undefined && (typeof maxReviews !== 'number' || maxReviews < 1))
    err('review_policy.max_daily_reviews must be a positive integer');
  ok('adaptive-rules.json checked');
}

// ── v3.1 comprehensive-course checks ────────────────────────────────────────
// New-format courses (schema_version 3.x with outcomes) get errors; legacy courses get warnings.
const strict = /^3\.[1-9]/.test(String(course.schema_version ?? '')) || (course.outcomes?.length ?? 0) > 0;
const finding = (msg) => (strict ? err(msg) : warn(msg));
console.log(`\nv3.1 checks (${strict ? 'strict: new-format course' : 'legacy course: findings are warnings'})`);

const BLOOM = ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'];
const modules = course.modules ?? [];
const moduleIds = new Set(modules.map(m => m.id));
const assessmentFiles = {};
if (existsSync(assessmentsDir)) {
  for (const file of readdirSync(assessmentsDir).filter(f => f.endsWith('.json'))) {
    const data = readJSON(join(assessmentsDir, file));
    if (data) assessmentFiles[file] = data;
  }
}
const pretestData = assessmentFiles['pretest.json'] ?? null;
const assessmentItems = Object.entries(assessmentFiles)
  .flatMap(([f, d]) => (/code-challenge-/i.test(f) ? (d.challenges ?? []) : (d.questions ?? [])).map(q => ({ file: f, q })));

function findCycle(nodes, edgesOf) {
  const state = new Map();
  const stack = [];
  const visit = (n) => {
    state.set(n, 1); stack.push(n);
    for (const d of edgesOf(n)) {
      if (!nodes.has(d)) continue;
      if (state.get(d) === 1) return [...stack.slice(stack.indexOf(d)), d];
      if (!state.has(d)) { const c = visit(d); if (c) return c; }
    }
    state.set(n, 2); stack.pop();
    return null;
  };
  for (const n of nodes) if (!state.has(n)) { const c = visit(n); if (c) return c; }
  return null;
}

// Prerequisite DAGs: lessons, concepts
{
  const lc = findCycle(new Set(Object.keys(allLessons)), id => allLessons[id].prerequisites ?? []);
  if (lc) finding(`lesson prerequisite cycle: ${lc.join(' → ')}`);
  const cc = findCycle(allConceptIds, id => (conceptsData?.concepts ?? []).find(c => c.id === id)?.depends_on ?? []);
  if (cc) finding(`concept depends_on cycle: ${cc.join(' → ')}`);
  if (!lc && !cc) ok('prerequisite graphs are acyclic');
}

// Outcomes → modules → lessons → assessment items
const outcomes = course.outcomes ?? [];
if (outcomes.length === 0) {
  finding('no course outcomes defined (add outcomes[] with Bloom levels)');
} else {
  const outcomeIds = new Set();
  const lessonsByOutcome = {};
  for (const l of Object.values(allLessons)) for (const o of l.outcome_ids ?? []) (lessonsByOutcome[o] ??= new Set()).add(l.id);
  for (const o of outcomes) {
    if (!o.id || !o.text) { finding('outcome missing id or text'); continue; }
    if (outcomeIds.has(o.id)) finding(`outcome ${o.id}: duplicate id`);
    outcomeIds.add(o.id);
    if (!BLOOM.includes(o.bloom)) finding(`outcome ${o.id}: bloom must be one of ${BLOOM.join('|')}`);
    const mods = (o.modules ?? []).filter(m => moduleIds.has(m));
    if (!mods.length) finding(`outcome ${o.id}: maps to no existing module`);
    for (const m of o.modules ?? []) if (!moduleIds.has(m)) finding(`outcome ${o.id}: module "${m}" does not exist`);
    const lessons = new Set([...(o.lessons ?? []), ...(lessonsByOutcome[o.id] ?? [])]);
    for (const lid of lessons) if (!allLessons[lid]) finding(`outcome ${o.id}: lesson "${lid}" does not exist`);
    if (![...lessons].some(l => allLessons[l])) finding(`outcome ${o.id}: maps to no lesson (set outcome.lessons or lesson.outcome_ids)`);
    const covered = assessmentItems.some(({ q }) => (q.outcome_ids ?? []).includes(o.id) || lessons.has(q.lesson_ref));
    if (!covered) finding(`outcome ${o.id}: no assessment item covers it (quiz/pretest item with outcome_ids or lesson_ref in its lessons)`);
  }
  for (const m of modules) {
    for (const oid of m.outcome_ids ?? []) if (!outcomeIds.has(oid)) finding(`${m.id}: outcome_id "${oid}" does not exist`);
  }
  ok(`${outcomes.length} outcomes checked`);
}

// Module structure: overview, entry checks, projects
if (strict) {
  modules.forEach((m, i) => {
    const by = m.overview?.by_the_end;
    if (!Array.isArray(by) || by.length < 3 || by.length > 5) err(`${m.id}: overview.by_the_end must list 3-5 items`);
    if (!m.overview?.why_it_matters) err(`${m.id}: overview.why_it_matters missing`);
    if (i > 0 && (m.entry_check?.length ?? 0) !== 3) err(`${m.id}: entry_check must have exactly 3 retrieval questions`);
    if (!m.module_project?.brief) warn(`${m.id}: module_project missing`);
  });
  if (!course.capstone?.brief || !course.capstone?.rubric?.length) err('capstone (title, brief, rubric, deliverables) missing or incomplete');
  if (!course.study_plan?.spacing) err('study_plan.spacing missing (e.g. "1-3-7-14-30")');
}

// Atoms + lesson citations + lesson template
function loadAtoms() {
  const strataSlugs = [...new Set([
    typeof course.strata === 'string' ? course.strata : course.strata?.slug,
    slug,
  ].filter(Boolean))];
  const rel = '03-synthesis/atoms.json';
  const roots = [
    resolve(homedir(), '.copilot/skills/strata/research'),
    resolve(process.cwd(), 'research'),
    resolve(import.meta.dirname, '../research'),
    resolve(import.meta.dirname, '../../vault/research'),
    resolve('../../vault/research'),
    resolve('../vault/research'),
    resolve('../../../vault/research'),
  ];
  const candidates = [
    ...(atomsFlag ? [resolve(atomsFlag)] : []),
    join(base, 'atoms.json'),
    ...strataSlugs.flatMap(s => roots.map(r => join(r, s, rel))),
  ];
  for (const c of candidates) if (existsSync(c)) { const d = readJSON(c); if (d?.atoms) return d.atoms; }
  if (atomsFlag) err(`--atoms file not found or has no atoms[]: ${atomsFlag}`);
  return null;
}
const atoms = loadAtoms();
if (!atoms && strict && !noAtoms) err('atoms file not found (looked in the course folder, Strata research/<slug>/03-synthesis/atoms.json; pass --atoms=<path> or --no-atoms)');
const atomIds = new Set((atoms ?? []).map(a => a.id));
const REQUIRED_SECTIONS = ['why this matters', 'prior knowledge check', 'core idea', 'worked example', 'try it', 'common mistakes', 'retrieval practice', 'summary'];
const lessonsDir = join(base, 'lessons');
{
  const uncited = [];
  const missingSections = [];
  const thin = [];
  const files = existsSync(lessonsDir) ? readdirSync(lessonsDir) : [];
  for (const lid of Object.keys(allLessons)) {
    const f = files.find(x => x === `${lid}.md` || x.startsWith(`${lid}-`));
    if (!f) { if (strict) err(`${lid}: lesson markdown file missing`); continue; }
    const md = readFileSync(join(lessonsDir, f), 'utf8');
    if (atoms) {
      const cited = new Set([...(allLessons[lid].atoms ?? []), ...(md.match(/\bA\d{3,}\b/g) ?? [])]);
      const valid = [...cited].filter(a => atomIds.has(a));
      if (!valid.length) uncited.push(lid);
      for (const a of cited) if (!atomIds.has(a) && /^A\d{3,}$/.test(a)) finding(`${lid}: cites unknown atom ${a}`);
    }
    if (strict) {
      const h2 = (md.match(/^##\s+(.+)$/gm) ?? []).map(h => h.replace(/^##\s+/, '').toLowerCase());
      const missing = REQUIRED_SECTIONS.filter(s => !h2.some(h => h.startsWith(s)));
      if (missing.length) missingSections.push(`${lid} (${missing.join(', ')})`);
      const words = (md.match(/\S+/g) ?? []).length;
      if (words < 350) thin.push(`${lid} (${words}w)`);
    }
  }
  if (atoms && uncited.length) finding(`${uncited.length} lesson(s) cite no valid atom id: ${uncited.slice(0, 8).join(', ')}${uncited.length > 8 ? '…' : ''}`);
  if (!atoms) console.log(`  ℹ no atoms file found${noAtoms ? ' (--no-atoms)' : ''} — atom citation checks skipped`);
  if (missingSections.length) err(`lessons missing template sections: ${missingSections.join('; ')}`);
  if (thin.length) warn(`lessons under the 350-word floor: ${thin.join(', ')}`);
  ok('lesson citations/template checked');
}

// Card v2 lint (scripts/lib/card-lint.mjs), skipped if the library is absent
{
  const lintPath = new URL('./lib/card-lint.mjs', import.meta.url);
  if (!existsSync(lintPath)) {
    console.log('  ℹ scripts/lib/card-lint.mjs not found — card lint skipped');
  } else if (cards.length) {
    const { lintDeck } = await import(lintPath.href);
    const res = lintDeck(cards);
    if (res.errors.length) {
      if (strict) { for (const e of res.errors.slice(0, 20)) err(`card lint: ${e.card ?? ''} ${e.rule}: ${e.message}`); if (res.errors.length > 20) err(`card lint: …${res.errors.length - 20} more errors`); }
      else warn(`card lint: ${res.errors.length} error(s) and ${res.warnings.length} warning(s) in legacy deck (run node scripts/lint-cards.mjs ${slug})`);
    } else ok(`card lint clean (${res.warnings.length} warnings)`);
    if (strict) {
      for (const c of cards) {
        if (!c.guid) err(`${c.id}: guid missing`);
        if (atoms && (!c.atom || !atomIds.has(c.atom))) err(`${c.id}: atom "${c.atom}" not found in atoms.json`);
      }
    }
  }
}

// Pretest ↔ concept coverage
{
  if (!pretestData) {
    if (course.pretest || strict) finding(`pretest missing (${course.pretest ?? 'assessments/pretest.json'})`);
    else warn('no pretest (assessments/pretest.json) — diagnostic skip/review disabled');
  } else {
    if (pretestData.kind !== 'pretest') finding('pretest.json: top-level kind must be "pretest"');
    const covered = new Set();
    for (const q of pretestData.questions ?? []) {
      if (!q.concepts?.length) finding(`pretest/${q.id}: concepts[] required`);
      for (const c of q.concepts ?? []) {
        if (hasConceptGraph && !allConceptIds.has(c)) finding(`pretest/${q.id}: concept "${c}" not in concepts.json`);
        covered.add(c);
      }
    }
    for (const m of modules) {
      const mc = new Set((m.lessons ?? []).flatMap(l => l.teaches_concepts ?? []));
      if (mc.size && ![...mc].some(c => covered.has(c))) finding(`pretest covers no concept taught in ${m.id}`);
    }
    ok(`pretest checked (${pretestData.questions?.length ?? 0} items, ${covered.size} concepts)`);
  }
}

// ── Summary ─────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
if (errorCount > 0) {
  console.error(`\n❌ Validation failed: ${errorCount} error(s), ${warnCount} warning(s)`);
  process.exit(1);
} else if (warnCount > 0) {
  console.warn(`\n⚠  Validation passed with ${warnCount} warning(s) — ${slug}`);
} else {
  console.log(`\n✓  Validation passed — ${slug} is a valid v3 curriculum`);
}
