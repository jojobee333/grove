## Citation block
- **ID**: S001
- **Title**: Spaced Repetition for Efficient Learning
- **Author / org**: Gwern Branwen
- **URL**: https://gwern.net/spaced-repetition
- **Date published**: 2009-03-11 (updated 2019-05-17)
- **Date accessed**: 2026-06-09
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Gwern is a well-known independent researcher with extensive work on learning science, meta-analysis, and self-experimentation
- **Publication credibility**: high — Comprehensive literature review with 300+ citations to peer-reviewed studies
- **Methodology disclosed**: yes — Extensive citations and review of experimental literature
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
This is a comprehensive research review covering the spacing effect (memory retention improves when study sessions are distributed over time rather than massed). The article synthesizes decades of cognitive psychology research demonstrating that spaced repetition systems (SRS) like SM-2, Anki, and Mnemosyne can scale to tens of thousands of flashcards while requiring only ~20 minutes daily review. The review covers testing effect, optimal spacing intervals, generality across domains (languages, math, medicine), and practical implementation.

## Key points
- **The spacing effect**: "if you have a question and you can only study it 5 times, your memory will be strongest if you spread your 5 tries out over a long period of time — days, weeks, and months"
- **Efficiency**: "Spacing was more effective than massing for 90% of participants" (multiple studies cited)
- **Scale**: Users report 6-30k+ flashcards manageable with daily 10-20 min review sessions
- **SM-2 algorithm**: SuperMemo's algorithm from the 1980s forms the basis of most modern SRS tools (Anki, Mnemosyne)
- **Testing effect strengthens spacing**: Actively recalling (testing) is superior to passive review; free recall > short answer > multiple choice > cloze deletion > recognition
- **Cross-domain evidence**: Spacing benefits seen in foreign vocab, medical facts, math problem solving, motor skills (with caveats), and even abstraction/induction tasks
- **5-minute rule**: "if over your lifetime you will spend more than 5 minutes looking something up or lose more than 5 minutes as a result of not knowing something, then it's worthwhile to memorize it with spaced repetition"
- **Limitations**: Requires initial discipline, feels inefficient compared to cramming in short term, best for factual/procedural knowledge rather than deep conceptual understanding

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Massed vs spaced retention after 8 years (Spanish vocab) | Massed: 6% recall; Spaced: varied by interval (30-day spacing best) | Bahrick & Phelps 1987 study; spacing delivered 28-day retention with half the practice |
| Retention advantage | Spaced ~2x better than massed | Multiple studies; Karpicke & Roediger 2003 found 56% vs 42% after 1 week |
| Daily review load for 18k cards | ~90-100 cards/day in <20 minutes | Gwern's personal data; exponential decay means old cards reviewed infrequently |
| Forgetting curve without review | ~50% recall after 3-5 days (massed) | Multiple studies; spacing extends this dramatically |

## Questions this source addresses
- Q1: What does the science say about spaced repetition algorithm variants beyond SM-2?
- Q3: What keeps learners engaged and reduces dropout in self-paced digital tools?
- Q6: What are the most effective formats for presenting knowledge in digital self-learning?

## Connections to other sources
- Cites comprehensive meta-analysis Cepeda et al 2006 (184 articles, 317 experiments on spacing)
- References Roediger & Karpicke extensively on testing effect
- Discusses SuperMemo algorithm research (SM-2 through SM-11+)
- Notes engagement problem: "Less than 20 people out of 4000 did more than one session" in one SRS web app study
