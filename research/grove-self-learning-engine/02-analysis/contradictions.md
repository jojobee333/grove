# Contradictions and Tensions — Grove Self-Learning Engine

## No direct contradictions found

After cross-referencing all four sources, no direct contradictions were identified. The sources largely complement each other, with each focusing on different aspects of learning systems.

## Tensions and nuances worth noting

### T1: Optimal spacing — precise algorithms vs. "any spacing beats massed"

**Sources**: S001 vs. S002
- **S001 (Gwern)**: Provides specific SM-2 algorithm with exponential intervals (first review after 1 day, then 6 days, then 2 weeks, etc.); emphasizes importance of getting intervals right to balance retention and review load
- **S002 (Retrieval Practice)**: Dr. Shana Carpenter's research conclusion is "any spacing is better than massed practice"; exact intervals matter less than presence of spacing

**Resolution**: These are not contradictory but rather different levels of optimization. S002 is saying "don't let perfect be enemy of good — just space things out." S001 is providing the algorithm for those who want to optimize further. For Grove: stick with SM-2 (research-validated), but don't obsess over fine-tuning intervals.

### T2: Teacher-led vs. pure self-directed learning strategies

**Sources**: S002 vs. S004
- **S002 (Retrieval Practice)**: Most strategies assume teacher facilitation (teacher creates low-stakes environment, facilitates buy-in, provides scaffolding prompts)
- **S004 (Autodidacticism)**: Pure self-directed learning with no teacher; learner must self-regulate and model their own scaffolding

**Resolution**: This is a genuine tension for Grove design. S002 strategies (concept mapping with retrieval, group brainstorming followed by individual retrieval) assume social/instructor context. Grove is solo. Need to adapt S002 techniques for solitary use:
- Replace teacher prompts with system prompts
- Replace peer discussion with self-explanation prompts
- Replace teacher feedback with adaptive hints/explanations

**Implication**: Can't directly port classroom strategies to Grove; need to translate them for solo context.

### T3: Complexity of adaptive systems — simple SM-2 vs. sophisticated student modeling

**Sources**: S001 vs. S003
- **S001 (Gwern)**: SM-2 spaced repetition is simple (5-point quality scale, exponential intervals) yet effective
- **S003 (Adaptive Learning)**: Advanced adaptive systems use Expert/Student/Instructional models, CAT algorithms, incorrect-answer analysis, AI inference engines

**Resolution**: Not contradictory — different tools for different purposes. SM-2 is for *when* to review (temporal spacing). CAT/adaptive systems are for *what* to teach next (content sequencing). Grove already has both: sm2.js for review scheduling, adaptive-sequencer.js for lesson/quiz sequencing. These should work together, not compete.

**Implication**: Don't try to make SM-2 do everything; keep temporal and content adaptation separate.

### T4: Intrinsic vs. extrinsic motivation (unresolved in sources)

**Sources**: S004 mentions individual rewards; S001 cites dropout problems; S002 emphasizes "fun" and low-stakes
- No source directly addresses intrinsic vs. extrinsic motivation trade-offs
- S004 says "rewards work best when individually chosen" but doesn't specify what kinds
- S001 implicitly suggests that visible ROI (5-minute rule, "18k cards in <20min/day") is motivating, but also notes massive dropout
- S002 focuses on making retrieval enjoyable and reducing anxiety, but doesn't discuss gamification or reward systems

**Resolution**: This is a gap, not a contradiction (see G4 in gaps.md). Need additional sources on self-determination theory, gamification research, engagement mechanics in digital learning.

**Implication**: Grove currently has minimal engagement mechanics (just percentage progress bars). This is a priority area for future research and implementation.

## Summary

The four sources are largely aligned. The main tensions are:
1. How much to optimize spacing intervals (answer: SM-2 is good enough)
2. How to translate teacher-led strategies to solo context (answer: need explicit adaptation)
3. How to balance simple and complex adaptive systems (answer: use both for different purposes)
4. How to motivate sustained engagement (answer: unresolved — needs more research)
