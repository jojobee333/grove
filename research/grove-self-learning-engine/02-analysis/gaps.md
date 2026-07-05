# Research Gaps — Grove Self-Learning Engine

| Gap | Affects Q# | Priority | Status |
|---|---|---|---|
| **G1**: Limited evidence on spaced repetition algorithm variants beyond SM-2 (e.g. FSRS, neural network schedulers, Leitner system comparisons) | Q1 | High | Partially answered — S001 confirms SM-2 is effective, but no comparative data on newer algorithms |
| **G2**: No data on optimal spacing intervals for self-directed vs. instructor-led contexts | Q1 | Medium | Unanswered — sources discuss spacing in general but not self-paced specifics |
| **G3**: Weak coverage of prerequisite graphs, knowledge space theory, mastery-gating evidence | Q2 | High | Partially answered — S003 mentions CAT and cognitive scaffolding but no detailed evidence on prerequisite graphs |
| **G4**: No empirical data on engagement patterns that reduce dropout in self-paced tools | Q3 | High | **Critical gap** — S001 cites dropout data (0.5% retention) but no solutions; S002 focuses on classroom, not self-paced |
| **G5**: Limited coverage of embedded metacognition techniques (confidence calibration, error analysis, self-explanation prompts) | Q4 | Medium | Partially answered — S004 mentions self-regulation need but no specific techniques for embedding it in software |
| **G6**: No data on goal-setting patterns (SMART goals, OKRs, micro-goals) for self-directed learning | Q5 | Medium | Unanswered — not covered by any source |
| **G7**: Weak coverage of progress visualization effectiveness (dashboards, skill trees, learning paths, badge systems) | Q5 | Medium | Unanswered — only generic mention of "progress tracking" in sources |
| **G8**: No data on knowledge format effectiveness (video vs text vs interactive, chunking strategies, multimedia principles) | Q6 | Low | Unanswered — S001 mentions cloze vs free recall but not content formats |

## Open questions requiring additional sources

1. **What does the research say about gamification in educational contexts?** (addresses G4, G7)
   - Badge systems, leaderboards, points, streaks — what works and what backfires?
   - Intrinsic vs. extrinsic motivation in self-paced learning

2. **What are the best-practice implementations of mastery-based progression?** (addresses G3)
   - Khan Academy, Duolingo, Brilliant.org — what does their data show?
   - Evidence for prerequisite graphs vs. linear sequences

3. **What metacognition scaffolds can be embedded in software without a human instructor?** (addresses G5)
   - Confidence ratings, self-explanation prompts, error pattern detection
   - Socratic questioning techniques in AI tutors

4. **What goal-setting and milestone frameworks have evidence for motivating self-directed learners?** (addresses G6)
   - Micro-goals, daily streaks, personalized learning paths
   - Evidence for user-set vs. system-generated goals

## Known limitations of current source set

- **Classroom bias**: S002 (Retrieval Practice) focuses heavily on teacher-led contexts; applicability to solitary self-study is unclear
- **Wikipedia generality**: S003 and S004 are overview articles, not deep dives; need primary research for Grove implementation decisions
- **Missing quantitative data**: Most sources are qualitative or cite small-sample studies; need larger RCTs or meta-analyses for high-confidence recommendations
- **Limited coverage of digital-native techniques**: Sources mostly pre-date modern gamification, social learning, and AI-adaptive systems (though S001 is updated through 2019)

## Recommended next steps if sourcing continues

1. Search for "gamification in education research" or "self-determination theory digital learning"
2. Look for case studies of successful self-paced platforms (Duolingo research blog, Khan Academy studies)
3. Find meta-analyses on mastery learning or competency-based education
4. Search for "metacognition prompts" or "self-explanation effect" in educational psychology
5. Look for "goal-setting theory" or "implementation intentions" in self-regulated learning context
