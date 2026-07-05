# Grove Self-Learning Engine Research — Executive Summary

**Research Question**: What strategies, techniques, and features would make Grove a significantly more effective self-directed learning engine?

**Bottom Line**: Grove's core pedagogy (SM-2 spaced repetition, adaptive sequencing, active recall) is already research-validated and sufficient. The critical missing piece is **engagement** — learners abandon the system before experiencing its benefits. The path to a more effective Grove runs through three pillars: engagement mechanics, self-regulation scaffolding, and enhanced adaptivity.

---

## Key Findings

### Finding 1: Engagement is the bottleneck, not algorithms
- Research shows spaced repetition works (90% of participants benefit), but dropout is massive: one SRS app retained <0.5% of users past first session
- **Implication**: Don't optimize SM-2 algorithm; build engagement loops (streaks, goals, visible progress)

### Finding 2: Self-regulation must be explicitly taught
- Self-directed learning requires discipline and metacognitive skills, but most learners don't arrive with these
- **Implication**: Embed prompts for reflection, confidence calibration, self-explanation — don't assume learners know how to learn

### Finding 3: Personalized rewards > generic progress bars
- Research shows individualized goals and milestones are more motivating than fixed progress percentages
- **Implication**: Let learners set their own targets; celebrate learner-relevant achievements; visualize knowledge graphs

### Finding 4: Free recall > multiple choice
- Effectiveness hierarchy: free recall > short answer > MCQ > recognition
- **Implication**: Add free-response flashcard type where learners type answer, then reveal and self-grade

### Finding 5: Analyze *why* answers are wrong, not just pass/fail
- Advanced adaptive systems identify specific misconceptions (e.g., "student is adding exponents") to enable targeted remediation
- **Implication**: Tag quiz distractors with misconceptions; build misconception → remediation mapping

---

## Three-Wave Implementation Roadmap

### Wave 1: Engagement Foundation (Highest ROI)
1. Personalized goal-setting UI (daily/weekly learner-chosen targets)
2. Streak counter and daily check-in prompts
3. Knowledge graph visualization (skill tree showing completed/available/locked content)
4. Onboarding that sets expectations ("Spacing feels slow but works")

**Success metric**: 2-week and 1-month learner return rate

### Wave 2: Self-Regulation Scaffolding
1. Metacognition prompts (after wrong answers: "Why was that incorrect? What strategy would help?")
2. Confidence calibration tracking ("How confident are you?" after each answer)
3. Weekly reflection ritual ("What did you learn this week? What was hardest?")
4. Pre-lesson prompts ("List 3 things you know about [topic]")

**Success metric**: Self-reported "learning how to learn" skill; time-to-mastery

### Wave 3: Enhanced Adaptivity
1. Distractor tagging (each wrong answer → specific misconception)
2. Misconception → remediation mapping (trigger micro-lessons on concept gaps)
3. Free-recall flashcard type (type answer → reveal → self-grade)

**Success metric**: Fewer repeated errors; faster prerequisite mastery

---

## Anti-Roadmap (What *Not* to Do)

- ❌ **Don't** optimize SM-2 algorithm (FSRS, neural schedulers) — current implementation is sufficient
- ❌ **Don't** merge temporal scheduling (SM-2) and content sequencing (adaptive-sequencer) — they solve different problems
- ❌ **Don't** add backend or social features yet — focus on solo scaffolding first

---

## Source Quality

- **4 sources** covering spaced repetition (Gwern comprehensive review), retrieval practice (Dr. Pooja Agarwal research), adaptive learning systems (Wikipedia with 86% efficacy across 37 studies), and autodidacticism (self-directed learning theory)
- **Coverage**: High-priority questions (Q1-Q3) well-addressed; gaps in gamification research, goal-setting frameworks, progress visualization
- **Confidence**: High on core recommendations (engagement, scaffolding); Medium on specific implementation tactics (need A/B testing)

---

## Next Steps

1. **Prototype Wave 1** (engagement): Streak counter + goal-setting + skill tree visualization
2. **Test with real learners**: Track return rate before/after engagement features
3. **Fill research gaps**: Search for gamification in education, mastery-based progression case studies, metacognition embedding techniques
4. **Iterate based on data**: If engagement improves, proceed to Wave 2 (scaffolding); if not, revisit engagement design

---

**Research completed**: 2026-06-09  
**Full report**: See `report.md` for detailed claims, evidence, and source analysis
