# Research Themes — Grove Self-Learning Engine

## Theme 1: Distributed practice (spacing) dramatically outperforms massed practice

**Cross-source consensus**: S001, S002, S003
- Gwern (S001): "Spacing was more effective than massed for 90% of participants"; exponential intervals allow 18k+ cards with <20min/day review
- Retrieval Practice (S002): Dr. Shana Carpenter's research shows "any spacing is better than massed practice"; exact intervals less critical than spacing itself
- Adaptive Learning (S003): Cognitive scaffolding systems create distributed assessment paths

**Implication for Grove**: Current SM-2 implementation is on solid ground; focus should shift to engagement/retention rather than algorithm optimization.

## Theme 2: Active recall (testing effect) is superior to passive review

**Cross-source consensus**: S001, S002
- Gwern (S001): Effectiveness hierarchy — free recall > short answer > MCQ > cloze deletion > recognition; "testing (and hence spacing) is best on...highly factual, verbal domains"
- Retrieval Practice (S002): Retrieval practice consistently outperforms re-reading; low-stakes formative use reduces anxiety while boosting retention

**Implication for Grove**: Flashcards and quizzes are right tool; consider adding more free-recall prompts beyond current MCQ/short-answer mix.

## Theme 3: Adaptive difficulty adjustment is critical for effective learning

**Cross-source consensus**: S001, S003
- Gwern (S001): SM-2 adjusts intervals based on performance; "the right time to practice is just at the moment you're about to forget"
- Adaptive Learning (S003): CAT uses binary search to determine skill level; advanced systems analyze *why* answers are incorrect to identify concept weaknesses

**Implication for Grove**: Existing adaptive-sequencer.js module should incorporate incorrect-answer analysis (not just pass/fail) to identify concept gaps.

## Theme 4: Self-regulation and discipline are the hardest parts of self-directed learning

**Cross-source consensus**: S002, S004
- Retrieval Practice (S002): Low-stakes retrieval as engagement mechanism; group work preceded by individual retrieval
- Autodidacticism (S004): "Successful self-teaching can require self-discipline and reflective capability. Some research suggests ability to regulate one's own learning may need to be modeled"

**Implication for Grove**: Need explicit scaffolding for self-regulation — prompts, check-ins, reflection exercises; can't assume learners arrive with metacognitive skills.

## Theme 5: Engagement and dropout are major unsolved problems in self-paced digital tools

**Cross-source consensus**: S001, S002, S004
- Gwern (S001): "Less than 20 people out of 4000 did more than one session" in one SRS web app; cramming wins short-term (feels efficient), spacing wins long-term (feels slow)
- Retrieval Practice (S002): Emphasizes making retrieval "fun" and low-stakes; teacher as facilitator of buy-in
- Autodidacticism (S004): 69.1% of software developers self-taught (2016), suggesting success is possible but requires intrinsic motivation

**Implication for Grove**: Critical gap — current app has no explicit engagement loop, progress gamification, or motivation scaffolding beyond percentage bars. This is the #1 priority to address.

## Theme 6: Cognitive scaffolding (Vygotsky ZPD) underpins effective adaptive systems

**Cross-source consensus**: S003, S004
- Adaptive Learning (S003): "cognitive path of assessment from lowest to highest based on demonstrated cognitive abilities"
- Autodidacticism (S004): Vygotsky (1978) scaffolding as framework for self-directed learning

**Implication for Grove**: Prerequisite graphs and mastery-gating in adaptive-sequencer.js align with this; need to make scaffolding more explicit in UI (show learner where they are in the knowledge graph).

## Theme 7: Rewards and feedback must be individualized to be effective

**Cross-source consensus**: S003, S004
- Adaptive Learning (S003): Entry-level branching (if correct → path A) falls short; advanced systems have no fixed navigation
- Autodidacticism (S004): "Rewards work best in motivating learning when they are specifically chosen on an individual student basis"

**Implication for Grove**: Generic progress bars insufficient; need personalized milestones, learner-selected goals, adaptive praise/feedback based on performance patterns.
