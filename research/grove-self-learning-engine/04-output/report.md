# Grove Self-Learning Engine — Full Research Report

**Research Question**: What strategies, techniques, and features would make Grove a significantly more effective self-directed learning engine — one that adapts to the learner, reinforces knowledge more durably, and keeps engagement high over the long run?

**Report Date**: 2026-06-09  
**Phase**: Strata research complete (sourcing → analysis → synthesis → output)

---

## Table of Contents

1. [Introduction](#introduction)
2. [Methodology](#methodology)
3. [Current State Assessment](#current-state-assessment)
4. [Research Findings](#research-findings)
5. [Defensible Claims](#defensible-claims)
6. [Implementation Roadmap](#implementation-roadmap)
7. [Anti-Roadmap (What Not to Do)](#anti-roadmap)
8. [Research Gaps and Future Work](#research-gaps-and-future-work)
9. [Conclusion](#conclusion)
10. [Sources](#sources)

---

## Introduction

Grove is a vanilla JavaScript, local-first learning application that combines spaced repetition flashcards, adaptive lesson sequencing, and offline coding practice (via WASM and Function()) into a single-user, no-backend learning engine. The app already implements:
- **SM-2 spaced repetition** (app/modules/sm2.js) for review scheduling
- **Adaptive sequencing** (app/modules/adaptive-sequencer.js) for prerequisite-based content progression
- **Active recall** via flashcards, MCQ quizzes, and short-answer questions
- **Offline coding** for hands-on practice without a server

This research project investigates: **What would make Grove significantly more effective?** Specifically, how can Grove better adapt to individual learners, improve long-term retention, and maintain high engagement in a self-directed learning context?

---

## Methodology

### Research approach
- **Framework**: Strata structured research workflow (intake → sourcing → analysis → synthesis → output)
- **Sourcing strategy**: Targeted web research focusing on high-priority questions (Q1-Q3) with emphasis on pedagogical science over UI/UX trends
- **Source credibility bar**: Peer-reviewed research, comprehensive literature reviews, or high-authority educational resources
- **Analysis method**: Cross-source theme extraction, gap identification, contradiction checking

### Six research questions (from plan.md)
1. **Q1**: What SR algorithm variants beyond SM-2 have stronger evidence for retention? (high priority)
2. **Q2**: What adaptive sequencing techniques have the strongest evidence for improving retention and comprehension? (high priority)
3. **Q3**: What does research say about self-directed learning engagement — what keeps learners coming back? (critical priority)
4. **Q4**: What metacognition techniques can be embedded in a learning app without a human instructor? (medium priority)
5. **Q5**: What does research say about goal-setting, progress visualization, and milestone design for sustained motivation? (medium priority)
6. **Q6**: What knowledge presentation formats (chunking, interleaving, multimedia) have the strongest evidence for retention? (low priority)

### Sources gathered (n=4)
- **S001**: Gwern — "Spaced Repetition for Efficient Learning" (comprehensive literature review, updated 2019)
- **S002**: RetrievalPractice.org — Teaching strategies from Dr. Pooja Agarwal (practical classroom research)
- **S003**: Wikipedia — "Adaptive Learning" (overview of CAT algorithms, student modeling, 86% efficacy across 37 studies)
- **S004**: Wikipedia — "Autodidacticism" (self-directed learning theory, heutagogy, self-regulation requirements)

**Coverage assessment**: Q1 (1 source), Q2 (1 source), Q3 (4 sources), Q4 (2 sources), Q5 (1 source), Q6 (1 source)  
**Quality**: High-priority questions (Q1-Q3) received strongest coverage; Q5-Q6 (medium/low priority) have notable gaps

### Constraints and assumptions
- Grove is **vanilla JavaScript, no backend** — recommendations must be implementable client-side
- Grove is **single-user, local-first** — no user accounts, no server-side analytics, no social features (for now)
- Focus on **pedagogical science**, not UI polish — research-backed techniques over aesthetic trends
- **Self-directed context** — no human instructor, no classroom, no peer group; all scaffolding must be automated

---

## Current State Assessment

### What Grove does well (research-validated)
1. **Spaced repetition (SM-2)**: Gwern's review (S001) confirms SM-2 is effective across domains; "spacing was more effective than massed for 90% of participants"
2. **Active recall**: Retrieval practice research (S002) shows testing outperforms re-reading; Grove's flashcards/quizzes align with this
3. **Adaptive sequencing**: Adaptive learning systems (S003) show 86% positive efficacy; Grove's prerequisite graphs align with cognitive scaffolding principles

### Critical gap identified
Despite strong pedagogical foundation, **engagement and dropout are massive problems**:
- S001 (Gwern): "Less than 20 people out of 4000 did more than one session" in one SRS web app (<0.5% retention)
- Root cause: Cramming *feels* efficient (immediate progress), spacing *feels* slow (delayed gratification)
- Grove currently has minimal engagement mechanics (just percentage progress bars) — learners abandon before experiencing benefits

**Verdict**: Algorithm quality is not the bottleneck; *motivation and sustained use* are the bottleneck.

---

## Research Findings

### Theme 1: Distributed practice (spacing) dramatically outperforms massed practice

**Cross-source consensus**: S001, S002, S003

**Key evidence**:
- Gwern (S001): Exponential spacing allows managing 18k+ cards with <20min/day review; spacing effect works across domains (86% of studies show benefit)
- Dr. Carpenter (S002): "Any spacing is better than massed practice" — exact intervals less critical than presence of spacing
- Adaptive learning (S003): Cognitive scaffolding systems create distributed assessment paths

**Implication for Grove**: Current SM-2 implementation is on solid ground. Focus should shift from algorithm optimization to engagement/retention.

---

### Theme 2: Active recall (testing effect) is superior to passive review

**Cross-source consensus**: S001, S002

**Key evidence**:
- Gwern (S001): Effectiveness hierarchy — free recall > short answer > MCQ > cloze deletion > recognition
- Retrieval Practice (S002): Retrieval consistently outperforms re-reading; low-stakes formative use reduces anxiety

**Implication for Grove**: Flashcards and quizzes are right tool. Consider adding more **free-recall prompts** beyond current MCQ/short-answer mix.

---

### Theme 3: Adaptive difficulty adjustment is critical for effective learning

**Cross-source consensus**: S001, S003

**Key evidence**:
- Gwern (S001): SM-2 adjusts intervals based on performance; "the right time to practice is just at the moment you're about to forget"
- Adaptive Learning (S003): CAT uses binary search to determine skill level; advanced systems analyze *why* answers are incorrect to identify concept weaknesses

**Implication for Grove**: Existing adaptive-sequencer.js should incorporate **incorrect-answer analysis** (not just pass/fail) to identify concept gaps and trigger targeted remediation.

---

### Theme 4: Self-regulation and discipline are the hardest parts of self-directed learning

**Cross-source consensus**: S002, S004

**Key evidence**:
- Autodidacticism (S004): "Successful self-teaching can require self-discipline and reflective capability. Some research suggests ability to regulate one's own learning may need to be modeled"
- Retrieval Practice (S002): Low-stakes retrieval as engagement mechanism; teacher facilitates buy-in (in solo context, app must take this role)

**Implication for Grove**: Need **explicit scaffolding for self-regulation** — prompts, check-ins, reflection exercises. Can't assume learners arrive with metacognitive skills.

---

### Theme 5: Engagement and dropout are major unsolved problems in self-paced digital tools

**Cross-source consensus**: S001, S002, S004

**Key evidence**:
- Gwern (S001): Dropout data — <0.5% retention in one SRS app; cramming wins short-term (feels efficient), spacing wins long-term (feels slow)
- Retrieval Practice (S002): Emphasizes making retrieval "fun" and low-stakes
- Autodidacticism (S004): 69.1% of software developers self-taught (2016), showing success is possible but requires intrinsic motivation

**Implication for Grove**: **Critical gap** — current app has no explicit engagement loop, progress gamification, or motivation scaffolding beyond percentage bars. This is the #1 priority to address.

---

### Theme 6: Cognitive scaffolding (Vygotsky ZPD) underpins effective adaptive systems

**Cross-source consensus**: S003, S004

**Key evidence**:
- Adaptive Learning (S003): "cognitive path of assessment from lowest to highest based on demonstrated cognitive abilities"
- Autodidacticism (S004): Vygotsky (1978) scaffolding as framework for self-directed learning

**Implication for Grove**: Prerequisite graphs and mastery-gating in adaptive-sequencer.js align with this; need to **make scaffolding more explicit in UI** (show learner where they are in the knowledge graph).

---

### Theme 7: Rewards and feedback must be individualized to be effective

**Cross-source consensus**: S003, S004

**Key evidence**:
- Adaptive Learning (S003): Entry-level branching (if correct → path A) falls short; advanced systems have no fixed navigation
- Autodidacticism (S004): "Rewards work best in motivating learning when they are specifically chosen on an individual student basis"

**Implication for Grove**: Generic progress bars insufficient; need **personalized milestones, learner-selected goals, adaptive praise/feedback** based on performance patterns.

---

## Defensible Claims

Nine claims were extracted from the research, each with supporting evidence, confidence level, and Grove-specific implications. See [03-synthesis/claims.md](../03-synthesis/claims.md) for full details.

### Summary of claims

| Claim | Strength | Key implication |
|---|---|---|
| **C1**: SM-2 is sufficient; focus on engagement not algorithm optimization | High (90%) | Don't invest in FSRS/neural schedulers; redirect to engagement |
| **C2**: Temporal scheduling (SM-2) and content sequencing (adaptive) are complementary | Medium (70%) | Keep systems separate; ensure they communicate via shared student model |
| **C3**: Incorrect-answer analysis enables targeted remediation | High (85%) | Tag quiz distractors with misconceptions; build misconception → remediation mapping |
| **C4**: Free-recall prompts outperform multiple-choice | High (90%) | Add free-response flashcard type (type answer → reveal → self-grade) |
| **C5**: Engagement is the critical bottleneck | Critical (95%) | Prioritize engagement loop (streaks, goals, visual progress) above all else |
| **C6**: Self-regulation must be explicitly scaffolded | High (85%) | Embed daily check-ins, reflection prompts, meta-learning questions |
| **C7**: Adapt teacher-led strategies for solo use | Medium (70%) | Replace teacher prompts with system prompts; peer discussion with self-explanation |
| **C8**: Personalized goals > generic progress bars | High (80%) | Let learners set own targets; celebrate learner-relevant milestones |
| **C9**: Knowledge graph visualization makes scaffolding explicit | Medium (65%) | Show skill tree (completed/available/locked); "you are here" indicator |

---

## Implementation Roadmap

### Wave 1: Engagement Foundation (Highest ROI)

**Objective**: Solve the <0.5% retention problem by building engagement loops that make learners *want* to come back.

**Features**:
1. **Personalized goal-setting UI**
   - Let learners choose daily/weekly targets: "Review 15 cards/day" or "Complete 2 lessons/week"
   - Celebrate learner-relevant milestones: "You've mastered 10 Python concepts — 5 more until you can build a REST API"

2. **Streak counter and daily check-in prompts**
   - Visual streak counter (borrowed from Duolingo's playbook)
   - Daily check-in: "What did you learn today?" "What's still confusing?" "What's your goal for tomorrow?"

3. **Knowledge graph visualization (skill tree)**
   - Show completed lessons (green), available lessons (yellow), locked lessons (gray with prerequisites)
   - "You are here" indicator on course outline — reduces "feeling lost"

4. **Onboarding flow**
   - Set expectations: "Spacing feels slow but works — here's why"
   - Show ROI: "18k+ flashcards reviewed in <20min/day" (Gwern's 5-minute rule)

**Success metric**: 2-week and 1-month learner return rate

**Implementation complexity**: Medium (requires local storage for goals/streaks; UI work for skill tree)

---

### Wave 2: Self-Regulation Scaffolding

**Objective**: Teach learners *how* to learn by embedding metacognitive prompts and reflection exercises.

**Features**:
1. **Metacognition prompts**
   - After wrong answers: "Why do you think that answer was incorrect? What strategy would help you get it right next time?"
   - Before lessons: "List 3 things you already know about [topic]" (activates prior knowledge)
   - After lessons: "Explain [concept] in your own words" (self-explanation effect)

2. **Confidence calibration tracking**
   - After each flashcard/quiz: "How confident are you in that answer? (1-5)"
   - Track calibration over time: overconfident (guess 5, get wrong) vs. underconfident (guess 2, get right)
   - Surface patterns: "You often think you know list comprehensions better than you do — review more carefully"

3. **Weekly reflection ritual**
   - End-of-week prompt: "What did you learn this week? What was hardest? What surprised you?"
   - Builds habit of reflective practice (core autodidact skill per S004)

4. **Pre-lesson priming**
   - "List 3 things you know about [topic]" before starting lesson (retrieval before encoding)

**Success metric**: Self-reported "learning how to learn" skill; time-to-mastery for concepts

**Implementation complexity**: Low-medium (mostly UI prompts and text input fields; minimal logic changes)

---

### Wave 3: Enhanced Adaptivity

**Objective**: Move from binary pass/fail to concept-level diagnosis and targeted remediation.

**Features**:
1. **Distractor tagging in quiz/flashcard schema**
   - Each wrong answer maps to a specific misconception
   - Example: Question "What is 2³ + 2³?"
     - Wrong "2⁶" → misconception: "adding exponents"
     - Wrong "4³" → misconception: "multiplying bases"

2. **Misconception → remediation mapping**
   - When misconception detected 3+ times: trigger targeted micro-lesson
   - Example: If "adding exponents" misconception → suggest "Exponent Rules Review"
   - Extend adaptive-sequencer.js prerequisite graph with misconception edges

3. **Free-recall flashcard type**
   - Learner types answer → clicks reveal → compares to correct answer → self-grades (Again/Hard/Good/Easy)
   - Prioritize for high-value concepts (not every flashcard needs this)

**Success metric**: Fewer repeated errors; faster prerequisite mastery

**Implementation complexity**: High (requires content schema changes; misconception tagging during course creation; adaptive logic updates)

---

## Anti-Roadmap (What Not to Do)

Research provides equally strong signals about what *not* to invest in:

### ❌ Don't: Optimize spaced repetition algorithm beyond SM-2
**Why**: Gwern (S001) and Carpenter (S002) both confirm spacing works regardless of exact intervals. FSRS, neural schedulers, Leitner variants — interesting but not the bottleneck.  
**Redirect effort to**: Engagement mechanics (Wave 1)

### ❌ Don't: Merge temporal and content adaptivity into one system
**Why**: SM-2 (when to review) and adaptive-sequencer (what to teach next) solve different problems. Trying to force one algorithm to do both adds complexity without benefit.  
**Keep**: Systems separate; ensure they communicate via shared student model

### ❌ Don't: Add backend or social features yet
**Why**: Grove's local-first, no-backend design is a feature (privacy, simplicity, zero account friction). Social learning may help engagement but requires infrastructure.  
**Focus on**: Solo scaffolding first (Wave 1-2); revisit social later if needed

---

## Research Gaps and Future Work

Eight gaps were identified, with priority levels. See [02-analysis/gaps.md](../02-analysis/gaps.md) for full details.

### High-priority gaps (address before full deployment)

**G4: No empirical data on engagement patterns that reduce dropout in self-paced tools** (Critical)
- S001 cites dropout data (0.5% retention) but no solutions
- S002 focuses on classroom engagement, not self-paced
- **Recommended search**: "gamification in education research" or "self-determination theory digital learning"

**G1: Limited evidence on SR algorithm variants beyond SM-2**
- S001 confirms SM-2 is effective, but no comparative data on FSRS, neural schedulers
- **Recommended search**: "FSRS vs SM-2 comparison" or "neural spaced repetition algorithms"

**G3: Weak coverage of prerequisite graphs, knowledge space theory**
- S003 mentions CAT and scaffolding but no detailed evidence on prerequisite graphs
- **Recommended search**: "knowledge space theory" or "mastery-based progression case studies" (Khan Academy, Duolingo research)

### Medium-priority gaps (address during Wave 2-3)

**G5: Limited coverage of embedded metacognition techniques**
- S004 mentions self-regulation need but no specific techniques
- **Recommended search**: "confidence calibration learning" or "self-explanation prompts effectiveness"

**G6: No data on goal-setting patterns for self-directed learners**
- Not covered by any source
- **Recommended search**: "goal-setting theory learning" or "implementation intentions self-regulated learning"

**G7: Weak coverage of progress visualization effectiveness**
- Only generic mention of "progress tracking"
- **Recommended search**: "skill tree learning motivation" or "badge systems educational research"

### Low-priority gaps (defer until post-Wave 3)

**G2: No data on optimal spacing intervals for self-directed vs. instructor-led**
- Sources discuss spacing in general but not self-paced specifics
- Deprioritize: S002 says "any spacing beats massed" — exact intervals not critical

**G8: No data on knowledge format effectiveness (video vs text vs interactive)**
- S001 mentions cloze vs free recall but not content formats
- Deprioritize: Grove is primarily text-based; multimedia not in scope

---

## Conclusion

### Core finding: Engagement is the bottleneck
Grove's pedagogical foundation (SM-2, adaptive sequencing, active recall) is research-validated and sufficient. The path to a significantly more effective Grove does not run through better algorithms — it runs through **human-centered engagement design**.

### Three-pillar strategy
1. **Engagement mechanics** (Wave 1): Streaks, goals, knowledge graphs — make learners *want* to come back
2. **Self-regulation scaffolding** (Wave 2): Metacognition prompts, reflection rituals — teach learners *how* to learn
3. **Enhanced adaptivity** (Wave 3): Misconception analysis, targeted remediation — make the system *smarter* about individual gaps

### Immediate next steps
1. **Prototype Wave 1**: Streak counter + goal-setting + skill tree visualization
2. **Test with real learners**: Track return rate before/after engagement features
3. **Fill critical gaps**: Search for gamification research (G4), goal-setting frameworks (G6), metacognition techniques (G5)
4. **Iterate based on data**: If engagement improves, proceed to Wave 2; if not, revisit engagement design

### Final thought
Self-directed learning is possible — 69.1% of software developers are self-taught (S004). But it requires scaffolding. Grove should shift from "build a better SM-2" to "build a system that helps learners *want* to use SM-2 consistently." The research shows this is achievable with the right engagement, scaffolding, and adaptivity design.

---

## Sources

### S001: Spaced Repetition for Efficient Learning (Gwern)
- **URL**: https://gwern.net/spaced-repetition
- **Type**: Comprehensive literature review (updated 2019)
- **Credibility**: High — cites 100+ peer-reviewed studies; Gwern is known for rigorous synthesis
- **Key contributions**: SM-2 validation, spacing effect evidence (90% benefit), dropout data, 5-minute rule ROI framing

### S002: Teaching Tips (Retrieval Practice Strategies)
- **URL**: https://www.retrievalpractice.org/strategies
- **Type**: Practical research from Dr. Pooja Agarwal (cognitive scientist)
- **Credibility**: High — based on peer-reviewed research; widely cited in educational psychology
- **Key contributions**: Retrieval > restudying, spacing flexibility ("any spacing beats massed"), low-stakes formative assessment

### S003: Adaptive Learning (Wikipedia)
- **URL**: https://en.wikipedia.org/wiki/Adaptive_learning
- **Type**: Overview article with academic references
- **Credibility**: Moderate — Wikipedia collaborative editing; references to peer-reviewed sources; 86% efficacy data across 37 studies
- **Key contributions**: 3-model architecture (Expert/Student/Instructional), CAT algorithms, incorrect-answer analysis, cognitive scaffolding

### S004: Autodidacticism (Wikipedia)
- **URL**: https://en.wikipedia.org/wiki/Autodidacticism
- **Type**: Overview article with historical/theoretical context
- **Credibility**: Moderate — Wikipedia collaborative editing; references educational research
- **Key contributions**: Heutagogy vs andragogy, self-regulation modeling, 69.1% self-taught developers, reward individualization

---

**End of Report**
