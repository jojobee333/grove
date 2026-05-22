import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, resolve } from 'path';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function toPoints(weight, normalized) {
  return Number((weight * clamp(normalized, 0, 1)).toFixed(2));
}

function readTextIfExists(path) {
  if (!existsSync(path)) return null;
  const stats = statSync(path);
  if (!stats.isFile()) return null;
  return readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
}

function stripCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, ' ');
}

function tokenizeWords(text) {
  const matches = text.toLowerCase().match(/[a-z0-9_]+/g);
  return matches || [];
}

function countMatches(text, regex) {
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

const DEFAULT_CALIBRATION_PROFILE = {
  explanationCitationDensityTarget: 2.5,
  sourceOverlapTarget: 0.06,
  sourceCitationDensityTarget: 2,
  sourceValidLinkRatioTarget: 1,
  sourceClaimRefCoverageTarget: 1,
};

function jaccardSimilarity(a, b) {
  const aSet = new Set(tokenizeWords(a));
  const bSet = new Set(tokenizeWords(b));
  const union = new Set([...aSet, ...bSet]);
  if (union.size === 0) return 0;
  let intersection = 0;
  for (const token of aSet) {
    if (bSet.has(token)) intersection += 1;
  }
  return intersection / union.size;
}

/**
 * Why: Lesson files are not consistently named across courses, so robust ID resolution
 * prevents silent quality-score inflation from unread lesson content.
 */
function resolveLessonFileById(lessonDir, lessonId) {
  if (!existsSync(lessonDir)) return null;
  const direct = join(lessonDir, `${lessonId}.md`);
  if (existsSync(direct)) return direct;

  const files = readdirSync(lessonDir).filter((name) => name.toLowerCase().endsWith('.md'));
  const prefix = `${lessonId.toLowerCase()}-`;
  const prefixed = files.find((name) => name.toLowerCase().startsWith(prefix));
  if (prefixed) return join(lessonDir, prefixed);
  const fallback = files.find((name) => name.toLowerCase().startsWith(lessonId.toLowerCase()));
  return fallback ? join(lessonDir, fallback) : null;
}

/**
 * Why: Meaning quality should reward clear conceptual framing and explicit synthesis,
 * not just artifact existence.
 */
function lessonMeaningAgent({ lessons, lessonTexts }) {
  const diagnostics = [];
  const scores = [];

  for (const lesson of lessons) {
    const text = lessonTexts.get(lesson.id) || '';
    const plain = stripCodeBlocks(text);
    const words = tokenizeWords(plain).length;
    const hasCoreIdea = /##\s+the core idea/i.test(text);
    const hasKeyPoints = /##\s+key points/i.test(text);
    const keyPointBullets = countMatches(text, /^-\s+/gm);

    const score =
      toPoints(0.35, clamp(words / 900, 0, 1)) +
      toPoints(0.25, hasCoreIdea ? 1 : 0) +
      toPoints(0.20, hasKeyPoints ? 1 : 0) +
      toPoints(0.20, clamp(keyPointBullets / 4, 0, 1));

    scores.push(score);
    diagnostics.push({
      lessonId: lesson.id,
      wordCount: words,
      hasCoreIdea,
      hasKeyPoints,
      keyPointBullets,
      score,
    });
  }

  const normalized = scores.length
    ? scores.reduce((sum, value) => sum + value, 0) / scores.length
    : 0;

  return {
    id: 'lesson_meaning_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics,
  };
}

/**
 * Why: Strong teaching material should defend claims with reasoning and boundaries,
 * so this agent checks argumentative structure and evidence behavior.
 */
function argumentQualityAgent({ lessons, lessonTexts }) {
  const diagnostics = [];
  const scores = [];

  for (const lesson of lessons) {
    const text = lessonTexts.get(lesson.id) || '';
    const plain = stripCodeBlocks(text);
    const causalMarkers = countMatches(plain, /\b(because|therefore|however|although|so that|thus|if|but)\b/gi);
    const citations = countMatches(plain, /\[S\d{3}\]/g);
    const hasLimitations = /##\s+limitations/i.test(text);
    const hasGoDeeper = /##\s+go deeper/i.test(text);
    const claimReferenced = lesson.strata_claim ? new RegExp(lesson.strata_claim.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(text) : true;

    const score =
      toPoints(0.30, clamp(causalMarkers / 16, 0, 1)) +
      toPoints(0.30, clamp(citations / 4, 0, 1)) +
      toPoints(0.15, hasLimitations ? 1 : 0) +
      toPoints(0.15, hasGoDeeper ? 1 : 0) +
      toPoints(0.10, claimReferenced ? 1 : 0);

    scores.push(score);
    diagnostics.push({
      lessonId: lesson.id,
      causalMarkers,
      citations,
      hasLimitations,
      hasGoDeeper,
      claimReferenced,
      score,
    });
  }

  const normalized = scores.length
    ? scores.reduce((sum, value) => sum + value, 0) / scores.length
    : 0;

  return {
    id: 'argument_quality_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics,
  };
}

/**
 * Why: Factual accuracy cannot be proven offline, so this agent surfaces heuristic
 * risk signals that correlate with overclaiming or weak attribution.
 */
function explanationAccuracyAgent({ lessons, lessonTexts, calibrationProfile }) {
  const diagnostics = [];
  const scores = [];

  for (const lesson of lessons) {
    const text = lessonTexts.get(lesson.id) || '';
    const plain = stripCodeBlocks(text);
    const words = tokenizeWords(plain).length;
    const citations = countMatches(plain, /\[S\d{3}\]/g);
    const absoluteClaims = countMatches(plain, /\b(always|never|guaranteed|cannot fail|impossible|proves that)\b/gi);
    const hasLimitations = /##\s+limitations/i.test(text);
    const citationDensity = words ? (citations / words) * 1000 : 0;
    const absolutesPenalty = absoluteClaims > 0 && citations === 0 ? 1 : absoluteClaims > 3 ? 0.5 : 0;

    const citationTarget = calibrationProfile.explanationCitationDensityTarget || DEFAULT_CALIBRATION_PROFILE.explanationCitationDensityTarget;

    const score =
      toPoints(0.45, clamp(citationDensity / citationTarget, 0, 1)) +
      toPoints(0.30, hasLimitations ? 1 : 0) +
      toPoints(0.25, clamp(1 - absolutesPenalty, 0, 1));

    scores.push(score);
    diagnostics.push({
      lessonId: lesson.id,
      citations,
      citationDensity,
      absoluteClaims,
      hasLimitations,
      citationTarget,
      score,
      note: 'Accuracy is heuristic and should be verified against source artifacts for high-stakes claims.',
    });
  }

  const normalized = scores.length
    ? scores.reduce((sum, value) => sum + value, 0) / scores.length
    : 0;

  return {
    id: 'explanation_accuracy_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics,
  };
}

/**
 * Why: Learners transfer better when examples are concrete and include edge cases,
 * so this agent scores example richness directly.
 */
function exampleQualityAgent({ lessons, lessonTexts }) {
  const diagnostics = [];
  const scores = [];

  for (const lesson of lessons) {
    const text = lessonTexts.get(lesson.id) || '';
    const codeBlocks = countMatches(text, /```[\s\S]*?```/g);
    const hasConcreteExample = /##\s+a concrete example/i.test(text) || /example/i.test(text);
    const edgeCaseSignals = countMatches(text, /\b(edge case|empty|null|none|error|failure|duplicate|boundary)\b/gi);
    const hasWalkthroughFlow = /walkthrough|step-by-step|start by/i.test(text.toLowerCase());

    const score =
      toPoints(0.35, clamp(codeBlocks / 2, 0, 1)) +
      toPoints(0.25, hasConcreteExample ? 1 : 0) +
      toPoints(0.20, clamp(edgeCaseSignals / 3, 0, 1)) +
      toPoints(0.20, hasWalkthroughFlow ? 1 : 0);

    scores.push(score);
    diagnostics.push({
      lessonId: lesson.id,
      codeBlocks,
      hasConcreteExample,
      edgeCaseSignals,
      hasWalkthroughFlow,
      score,
    });
  }

  const normalized = scores.length
    ? scores.reduce((sum, value) => sum + value, 0) / scores.length
    : 0;

  return {
    id: 'example_quality_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics,
  };
}

/**
 * Why: Distribution metrics miss item quality, so this agent inspects option integrity,
 * ambiguity patterns, distractor plausibility, and explanation depth per MCQ.
 */
function quizItemQualityAgent({ quizFiles }) {
  const perItem = [];
  let totalItemScore = 0;
  let totalItems = 0;

  for (const file of quizFiles) {
    const questions = file.questions || [];
    for (const question of questions) {
      if (question.type !== 'mcq') continue;
      totalItems += 1;
      const options = question.options || {};
      const keys = Object.keys(options);
      const correct = options[question.correct] || '';
      const distractors = keys.filter((key) => key !== question.correct).map((key) => options[key]);

      const hasFourOptions = keys.length === 4;
      const hasCorrectOption = !!question.correct && keys.includes(question.correct);
      const hasExplanation = typeof question.explanation === 'string' && question.explanation.trim().length >= 50;
      const avoidsAmbiguityPattern = !/all of the above|none of the above|always|never/i.test(question.question || '');
      const distractorSimilarity = distractors.length
        ? distractors.map((d) => jaccardSimilarity(correct, d)).reduce((sum, value) => sum + value, 0) / distractors.length
        : 0;
      const plausibleDistractors = distractorSimilarity >= 0.08 && distractorSimilarity <= 0.65;

      const itemScore =
        toPoints(0.22, hasFourOptions ? 1 : 0) +
        toPoints(0.22, hasCorrectOption ? 1 : 0) +
        toPoints(0.22, hasExplanation ? 1 : 0) +
        toPoints(0.16, avoidsAmbiguityPattern ? 1 : 0) +
        toPoints(0.18, plausibleDistractors ? 1 : 0);

      totalItemScore += itemScore;
      perItem.push({
        file: file.name,
        questionId: question.id,
        hasFourOptions,
        hasCorrectOption,
        hasExplanation,
        avoidsAmbiguityPattern,
        distractorSimilarity: Number(distractorSimilarity.toFixed(3)),
        plausibleDistractors,
        score: Number((itemScore * 100).toFixed(2)),
      });
    }
  }

  const normalized = totalItems ? totalItemScore / totalItems : 0;
  return {
    id: 'quiz_item_quality_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics: perItem,
    evaluatedItems: totalItems,
  };
}

/**
 * Why: Material quality claims should be anchored to explicit sources, so this agent
 * verifies citation links and lexical alignment between lessons and cited artifacts.
 */
function sourceGroundedClaimVerifierAgent({ lessons, lessonTexts, lessonPaths, calibrationProfile }) {
  const diagnostics = [];
  const scores = [];

  for (const lesson of lessons) {
    const lessonText = lessonTexts.get(lesson.id) || '';
    const lessonPath = lessonPaths.get(lesson.id);
    const citationTagCount = countMatches(lessonText, /\[S\d{3}\]/g);

    const linkTargets = [];
    const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
    let match = linkRegex.exec(lessonText);
    while (match) {
      const rawTarget = String(match[1] || '').trim();
      if (rawTarget && !rawTarget.startsWith('http') && /\.md$/i.test(rawTarget) && /research/i.test(rawTarget)) {
        linkTargets.push(rawTarget.split('#')[0]);
      }
      match = linkRegex.exec(lessonText);
    }

    const resolvedSources = [];
    for (const target of linkTargets) {
      const resolved = lessonPath
        ? resolve(dirname(lessonPath), target)
        : null;
      if (resolved && existsSync(resolved)) {
        resolvedSources.push(resolved);
      }
    }

    const sourceTexts = resolvedSources
      .map((path) => readTextIfExists(path) || '')
      .map((text) => stripCodeBlocks(text));
    const sourceCorpus = sourceTexts.join('\n');
    const lessonPlain = stripCodeBlocks(lessonText);
    const lexicalOverlap = sourceCorpus ? jaccardSimilarity(lessonPlain, sourceCorpus) : 0;

    const claimRefs = String(lesson.strata_claim || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const claimRefsMentioned = claimRefs.length === 0
      ? 1
      : claimRefs.filter((claimRef) => lessonText.includes(claimRef)).length / claimRefs.length;

    const citationDensity = tokenizeWords(lessonPlain).length
      ? (citationTagCount / tokenizeWords(lessonPlain).length) * 1000
      : 0;
    const validLinkRatio = linkTargets.length ? resolvedSources.length / linkTargets.length : 0;

    const validLinkRatioTarget = calibrationProfile.sourceValidLinkRatioTarget || DEFAULT_CALIBRATION_PROFILE.sourceValidLinkRatioTarget;
    const overlapTarget = calibrationProfile.sourceOverlapTarget || DEFAULT_CALIBRATION_PROFILE.sourceOverlapTarget;
    const sourceCitationDensityTarget = calibrationProfile.sourceCitationDensityTarget || DEFAULT_CALIBRATION_PROFILE.sourceCitationDensityTarget;
    const claimRefCoverageTarget = calibrationProfile.sourceClaimRefCoverageTarget || DEFAULT_CALIBRATION_PROFILE.sourceClaimRefCoverageTarget;

    const score =
      toPoints(0.35, clamp(validLinkRatio / validLinkRatioTarget, 0, 1)) +
      toPoints(0.30, clamp(lexicalOverlap / overlapTarget, 0, 1)) +
      toPoints(0.20, clamp(citationDensity / sourceCitationDensityTarget, 0, 1)) +
      toPoints(0.15, clamp(claimRefsMentioned / claimRefCoverageTarget, 0, 1));

    scores.push(score);
    diagnostics.push({
      lessonId: lesson.id,
      citationTagCount,
      linkedSourceCount: linkTargets.length,
      resolvedSourceCount: resolvedSources.length,
      lexicalOverlap: Number(lexicalOverlap.toFixed(3)),
      citationDensity: Number(citationDensity.toFixed(3)),
      claimRefsMentioned: Number(claimRefsMentioned.toFixed(3)),
      thresholds: {
        validLinkRatioTarget,
        overlapTarget,
        sourceCitationDensityTarget,
        claimRefCoverageTarget,
      },
      score,
    });
  }

  const normalized = average(scores);
  return {
    id: 'source_grounded_claim_verifier_agent',
    score: Number((normalized * 100).toFixed(2)),
    diagnostics,
  };
}

/**
 * Why: A bounded critic pass provides a stable final judgment while avoiding
 * unbounded self-reflection loops.
 */
function criticAgent(agents, passBudget = 2, weightsOverride = null) {
  const weights = {
    lesson_meaning_agent: 0.19,
    argument_quality_agent: 0.19,
    explanation_accuracy_agent: 0.17,
    example_quality_agent: 0.15,
    quiz_item_quality_agent: 0.15,
    source_grounded_claim_verifier_agent: 0.15,
    ...(weightsOverride || {}),
  };

  const reflections = [];
  let weighted = 0;
  for (let pass = 1; pass <= passBudget; pass += 1) {
    weighted = agents.reduce((sum, agent) => {
      const weight = weights[agent.id] || 0;
      return sum + (agent.score * weight);
    }, 0);
    reflections.push({
      pass,
      weightedScore: Number(weighted.toFixed(2)),
      note: pass === 1
        ? 'Initial synthesis from specialist agents.'
        : 'Reflection pass confirmed no additional deterministic signal changes.',
    });
  }

  return {
    id: 'material_quality_critic',
    score: Number(weighted.toFixed(2)),
    reflections,
  };
}

/**
 * Why: The orchestrator runs specialized quality agents and fuses them into one
 * actionable material-quality judgment for each course.
 */
export function runMaterialQualityWorkflow({ courseDir, lessons, assessmentsDir, calibrationProfile = DEFAULT_CALIBRATION_PROFILE, calibrationProfileName = 'default' }) {
  const lessonDir = join(courseDir, 'lessons');
  const lessonTexts = new Map();
  const lessonPaths = new Map();

  for (const lesson of lessons) {
    const lessonPath = resolveLessonFileById(lessonDir, lesson.id);
    lessonPaths.set(lesson.id, lessonPath);
    lessonTexts.set(lesson.id, lessonPath ? (readTextIfExists(lessonPath) || '') : '');
  }

  let quizFiles = [];
  if (existsSync(assessmentsDir)) {
    const files = readdirSync(assessmentsDir)
      .filter((file) => /^quiz-.*\.json$/i.test(file))
      .sort();
    quizFiles = files.map((name) => ({
      name,
      ...JSON.parse(readFileSync(join(assessmentsDir, name), 'utf8').replace(/^\uFEFF/, '')),
    }));
  }

  const agents = [
    lessonMeaningAgent({ lessons, lessonTexts }),
    argumentQualityAgent({ lessons, lessonTexts }),
    explanationAccuracyAgent({ lessons, lessonTexts, calibrationProfile }),
    exampleQualityAgent({ lessons, lessonTexts }),
    quizItemQualityAgent({ quizFiles }),
    sourceGroundedClaimVerifierAgent({ lessons, lessonTexts, lessonPaths, calibrationProfile }),
  ];

  const critic = criticAgent(agents, 2, calibrationProfile.criticWeights || null);
  const recommendations = [];

  const lowAgents = agents.filter((agent) => agent.score < 75);
  for (const agent of lowAgents) {
    if (agent.id === 'lesson_meaning_agent') recommendations.push('Improve lesson meaning clarity with stronger core-idea framing and explicit key-point summaries.');
    if (agent.id === 'argument_quality_agent') recommendations.push('Increase evidence-backed argumentation and add explicit limitations/uncertainty handling where relevant.');
    if (agent.id === 'explanation_accuracy_agent') recommendations.push('Add stronger citation density and reduce unsupported absolute claims in lesson prose.');
    if (agent.id === 'example_quality_agent') recommendations.push('Expand concrete examples with edge cases and step-by-step implementation walkthroughs.');
    if (agent.id === 'quiz_item_quality_agent') recommendations.push('Upgrade MCQ quality: plausible distractors, stronger explanations, and cleaner ambiguity control.');
    if (agent.id === 'source_grounded_claim_verifier_agent') recommendations.push('Strengthen source grounding: add valid source links for claims and improve lesson-to-source evidence traceability.');
  }

  return {
    workflow: 'agentic-material-quality-v1',
    calibrationProfileName,
    agents,
    critic,
    materialQualityScore: critic.score,
    recommendations,
  };
}
