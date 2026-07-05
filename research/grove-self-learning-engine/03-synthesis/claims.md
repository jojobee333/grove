# Claims Map

## Claims map

| Q# | Claim | Strength | S-numbers |
|---|---|---|---|
| Q1 | **C1**: Grove's current SM-2 implementation is research-validated and sufficient; further algorithm optimization (FSRS, neural schedulers) is not a priority given engagement is the bottleneck | High | S001, S002 |
| Q1, Q2 | **C2**: Spaced repetition scheduling (SM-2) and content sequencing (adaptive-sequencer) serve different purposes and should remain separate systems working in concert | Medium | S001, S003 |
| Q2 | **C3**: Grove's adaptive sequencer should analyze *why* answers are incorrect (concept weakness detection) rather than just pass/fail scoring to enable targeted remediation | High | S003 |
| Q2, Q6 | **C4**: Free-recall prompts are more effective than multiple-choice for retention; Grove should add more free-response flashcards alongside existing MCQ/short-answer mix | High | S001, S002 |
| Q3 | **C5**: Engagement and sustained motivation are the single biggest obstacle to Grove's effectiveness; dropout prevention is higher priority than algorithm refinement | Critical | S001, S004 |
| Q3, Q4 | **C6**: Self-regulation scaffolding (daily check-ins, reflection prompts, meta-learning questions) must be explicitly built into Grove; cannot assume learners arrive with these skills | High | S002, S004 |
| Q4 | **C7**: Teacher-led retrieval practice strategies (low-stakes quizzing, concept mapping, group retrieval) can be adapted for solo learners via system prompts and self-explanation cues | Medium | S002, S004 |
| Q5 | **C8**: Generic progress bars are insufficient for motivation; Grove needs personalized milestones, learner-set goals, and individualized rewards to sustain engagement | High | S003, S004 |
| Q5 | **C9**: Knowledge graph visualization showing learner's current position and prerequisite relationships would make cognitive scaffolding explicit and reduce feeling of "lost in content" | Medium | S003, S004 |

## Claim details

### C1: SM-2 is sufficient; focus on engagement not algorithm optimization

**Assertion**: Grove's current SM-2 implementation is research-validated and sufficient for effective spaced repetition. Further algorithm optimization (FSRS, neural schedulers, Leitner variants) is not a priority given that engagement/dropout is the actual bottleneck limiting Grove's effectiveness.

**Supporting evidence**:
- S001 (Gwern): SM-2 allows managing 18,000+ cards with <20min/day review; "spacing was more effective than massed for 90% of participants"; algorithm has decades of validation
- S002 (Retrieval Practice): Dr. Carpenter's research shows "any spacing is better than massed practice"; exact interval precision matters less than presence of spacing
- S001 (Gwern): Dropout data — "less than 20 people out of 4000 did more than one session" in one SRS web app; engagement is the real problem, not algorithm quality

**Counterevidence**: None found in sources

**Confidence**: High (90%)

**Implications for Grove**: 
- Do not invest engineering time in SM-2 alternatives
- Redirect effort to engagement mechanics (streaks, milestones, motivation scaffolding)
- SM-2 parameters (ease factor, interval modifiers) are already tunable; default settings are sufficient

---

### C2: Temporal scheduling (SM-2) and content sequencing (adaptive) are complementary, not competing

**Assertion**: Spaced repetition scheduling (when to review) and adaptive content sequencing (what to teach next) serve different purposes and should remain separate systems working in concert, not merged into one algorithm.

**Supporting evidence**:
- S001 (Gwern): SM-2 optimizes *temporal* spacing — when learner should see a card again based on forgetting curve
- S003 (Adaptive Learning): CAT and student modeling optimize *content* selection — which concepts to teach based on demonstrated mastery and prerequisite relationships
- Architecture evidence: Grove already has both (sm2.js for review timing, adaptive-sequencer.js for lesson/quiz progression); these solve different problems

**Counterevidence**: S003 mentions some systems combine both, but doesn't claim this is superior

**Confidence**: Medium (70%) — sources don't directly compare combined vs. separate approaches

**Implications for Grove**:
- Keep sm2.js and adaptive-sequencer.js as separate modules
- Ensure they communicate via shared student model (mastery data, performance history)
- Don't try to force SM-2 to do content selection or vice versa

---

### C3: Incorrect-answer analysis enables targeted remediation

**Assertion**: Grove's adaptive sequencer should analyze *why* answers are incorrect (identifying specific concept weaknesses) rather than just binary pass/fail scoring, to enable targeted remediation and better student modeling.

**Supporting evidence**:
- S003 (Adaptive Learning): Advanced systems "analyze why answers are incorrect (e.g., student adding exponents instead of combining like terms signals concept weakness, not just wrong answer)"
- S003: Student model should track not just "did they get it right" but "what misconception do they have"

**Counterevidence**: None found

**Confidence**: High (85%) — clear pedagogical benefit, though implementation complexity is non-trivial

**Implications for Grove**:
- Extend quiz/flashcard schema to support distractor tagging (each wrong answer maps to a misconception)
- Build misconception → remediation mapping (if student shows misconception X, suggest lesson Y)
- Requires content authors to tag distractors during course creation (tooling investment)

---

### C4: Free-recall prompts outperform multiple-choice

**Assertion**: Free-recall prompts (open-ended questions requiring retrieval from memory) are more effective than multiple-choice for long-term retention. Grove should add more free-response flashcards alongside existing MCQ/short-answer mix.

**Supporting evidence**:
- S001 (Gwern): Effectiveness hierarchy — "free recall > short answer > MCQ > cloze deletion > recognition"
- S002 (Retrieval Practice): Retrieval practice (active recall) consistently outperforms recognition tasks

**Counterevidence**: Free-recall requires manual grading or self-grading; MCQ is easier to implement and auto-grade

**Confidence**: High (90%) on effectiveness; Medium (60%) on practical feasibility for Grove (which is offline/local-first)

**Implications for Grove**:
- Add "free-response" card type where learner types answer, then reveals correct answer and self-grades
- UI pattern: type answer → click reveal → self-score (Again/Hard/Good/Easy buttons)
- Prioritize for high-value facts/concepts, not everything

---

### C5: Engagement is the critical bottleneck

**Assertion**: Engagement and sustained motivation are the single biggest obstacle to Grove's effectiveness as a self-directed learning tool. Dropout prevention is higher priority than any algorithm or pedagogy refinement.

**Supporting evidence**:
- S001 (Gwern): "Less than 20 people out of 4000 did more than one session" in one SRS web app; even with perfect spacing algorithm, retention is <0.5%
- S001: Cramming *feels* efficient (immediate progress), spacing *feels* slow (delayed gratification) — psychological barrier
- S004 (Autodidacticism): 69.1% of developers self-taught, but sources don't track dropout rate; implies high-motivation population

**Counterevidence**: None directly contradicting, but S004 shows self-directed learning is possible with right conditions

**Confidence**: Critical (95%) — strongest signal from all sources

**Implications for Grove**:
- **Priority 1**: Build engagement loop (streaks, daily goals, visual progress, celebration moments)
- Investigate gamification research (see gaps.md G4) for evidence-based mechanics
- Consider onboarding flow that sets expectations (spacing feels slow but works)
- Track engagement metrics (session frequency, dropout triggers) if analytics ever added

---

### C6: Self-regulation must be explicitly scaffolded

**Assertion**: Self-regulation scaffolding (daily check-ins, reflection prompts, meta-learning questions) must be explicitly built into Grove. Cannot assume learners arrive with metacognitive skills.

**Supporting evidence**:
- S004 (Autodidacticism): "Successful self-teaching can require self-discipline and reflective capability. Some research suggests ability to regulate one's own learning may need to be modeled"
- S002 (Retrieval Practice): Low-stakes formative use reduces anxiety; teacher facilitates buy-in — in solo context, app must take this role

**Counterevidence**: None found

**Confidence**: High (85%)

**Implications for Grove**:
- Add daily/weekly check-in prompts: "What did you learn today?" "What's still confusing?" "What's your goal for tomorrow?"
- Add reflection questions after lessons/quizzes: "How confident are you?" "What strategy did you use?"
- Consider habit-building features (daily reminders, streak tracking) to support discipline

---

### C7: Adapt teacher-led strategies for solo use

**Assertion**: Teacher-led retrieval practice strategies (low-stakes quizzing, concept mapping, group retrieval) can be adapted for solo learners by replacing teacher/peer interactions with system prompts and self-explanation cues.

**Supporting evidence**:
- S002 (Retrieval Practice): Strategies include concept mapping with retrieval, group brainstorming → individual retrieval, teacher-provided retrieval cues
- S004 (Autodidacticism): Self-regulation can be modeled; scaffolding techniques include prompts and structured reflection

**Counterevidence**: Social/collaborative element may be harder to replicate in solo context

**Confidence**: Medium (70%) — conceptually sound but implementation effectiveness uncertain without testing

**Implications for Grove**:
- Replace "teacher asks question" with system prompt: "Before moving on, explain [concept] in your own words"
- Replace "group brainstorm" with pre-quiz prompt: "List 3 things you already know about [topic]"
- Add self-explanation prompts after wrong answers: "Why do you think that answer was incorrect?"

---

### C8: Personalized goals > generic progress bars

**Assertion**: Generic progress bars are insufficient for sustained motivation. Grove needs personalized milestones, learner-set goals, and individualized rewards to sustain engagement over weeks/months.

**Supporting evidence**:
- S004 (Autodidacticism): "Rewards work best in motivating learning when they are specifically chosen on an individual student basis"
- S003 (Adaptive Learning): Entry-level tools with fixed navigation (linear progress bars) fall short; advanced systems have no fixed path

**Counterevidence**: None found, but no specific evidence on what kinds of goals/rewards work best (see gaps.md G6)

**Confidence**: High (80%) — clear principle, but implementation details need more research

**Implications for Grove**:
- Add goal-setting UI: learner chooses daily/weekly targets (e.g., "Complete 3 lessons/week" or "Review 20 cards/day")
- Personalized milestones: celebrate learner-relevant achievements (not just generic "50% complete")
- Explore reward types: badges, unlockable content, skill-tree visualization, learning streak counter

---

### C9: Knowledge graph visualization makes scaffolding explicit

**Assertion**: Knowledge graph visualization showing learner's current position in the curriculum and prerequisite relationships would make cognitive scaffolding explicit, reduce "feeling lost," and increase learner agency.

**Supporting evidence**:
- S003 (Adaptive Learning): "cognitive path of assessment from lowest to highest based on demonstrated cognitive abilities" — making this path visible could help learner understand where they are
- S004 (Autodidacticism): Heutagogy emphasizes learner at center of own learning; transparency about structure supports self-direction
- Grove implementation note: adaptive-sequencer.js already has prerequisite graph internally; just not visualized

**Counterevidence**: S003 notes some advanced systems have "no underlying navigation" by design (infinite adaptivity); showing structure might constrain learner perception

**Confidence**: Medium (65%) — theoretically sound but unclear if benefits outweigh complexity

**Implications for Grove**:
- Add skill-tree or knowledge-graph view showing: completed lessons (green), available lessons (yellow), locked lessons (gray with prerequisite shown)
- Consider "you are here" indicator on course outline
- Balance transparency (show structure) with flexibility (don't rigidly gate everything)
