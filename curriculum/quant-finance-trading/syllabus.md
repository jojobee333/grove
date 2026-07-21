# Syllabus
## FINQ 101: Quantitative Financial Analysis and Trading Fundamentals

---

### Course Information

| Field | Detail |
|-------|--------|
| **Course Number** | FINQ 101 |
| **Title** | Quantitative Financial Analysis and Trading Fundamentals |
| **Level** | 100-level (Introductory) |
| **Credits** | 3 credit hours |
| **Term Length** | 15 weeks |
| **Class Sessions** | Two 75-minute sessions per week (or equivalent) |
| **Prerequisites** | None — all quantitative content is introduced from first principles |
| **Delivery Format** | Hybrid (lecture + self-paced digital components) |

---

### Course Description

This course introduces students to the theory and practice of quantitative financial analysis and systematic trading. Beginning with the structure of financial markets and fundamental statistics, students progress through technical analysis, strategy design, backtesting methodology, and hands-on Python implementation. The course emphasizes practical skills: by the end of the term, students will have built and backtested a simple trading strategy from scratch. No prior programming or finance experience is required.

---

### Learning Outcomes

Upon successful completion of this course, students will be able to:

1. **Explain** (Knowledge) the structure of financial markets and the role of systematic trading within them
2. **Calculate** (Application) key statistical metrics including returns, volatility, and Sharpe ratio
3. **Interpret** (Analysis) technical indicators such as moving averages, RSI, and Bollinger Bands
4. **Design** (Synthesis) a complete trading strategy specification including entry, exit, position sizing, and risk management rules
5. **Evaluate** (Evaluation) backtesting results for common methodological flaws including look-ahead bias, survivorship bias, and overfitting
6. **Implement** (Application) a data-driven backtesting workflow using Python, pandas, and yfinance

*Outcomes mapped to Bloom's Taxonomy (1956, revised 2001)*

---

### Required Materials

All required tools are free and open-source:

- **Python 3.10+** — https://www.python.org/downloads/
- **pandas** — `pip install pandas`
- **yfinance** — `pip install yfinance`
- **numpy** — `pip install numpy`
- **matplotlib** — `pip install matplotlib`

**Recommended Reading (not required, library access available):**
- Chan, Ernest P. *Quantitative Trading: How to Build Your Own Algorithmic Trading Business* (2nd ed., 2021)
- Chan, Ernest P. *Algorithmic Trading: Winning Strategies and Their Rationale* (2013)

**Online Resources:**
- Investopedia (https://www.investopedia.com) — reference for terminology
- QuantLib documentation (https://www.quantlib.org) — advanced reference

---

### Weekly Schedule

| Week | Module | Topic |
|------|--------|-------|
| 1 | M1 | Introduction to Financial Markets and the Quantitative Approach |
| 2 | M1 | Asset Classes, Market Participants, and the Systematic vs. Discretionary Divide |
| 3 | M2 | Returns, Risk, and Probability Distributions |
| 4 | M2 | Volatility, Standard Deviation, and the Sharpe Ratio |
| 5 | M2 | Correlation, Position Sizing, and Basic Portfolio Math |
| 6 | M3 | Technical Analysis: Moving Averages and Trend Indicators |
| 7 | M3 | Technical Analysis: Oscillators (RSI, MACD) and Bollinger Bands |
| 8 | M3 | Trading Signals: Combining Indicators into Actionable Rules |
| 9 | M4 | Strategy Archetypes: Momentum and Trend-Following |
| 10 | M4 | Strategy Archetypes: Mean Reversion and Pairs Trading |
| 11 | M4 | Complete Strategy Design: Entry, Exit, Position Sizing, and Stop-Losses |
| 12 | M5 | Backtesting Methodology: The Right Way and the Wrong Way |
| 13 | M5 | Validation: Out-of-Sample Testing, Walk-Forward Analysis, and Paper Trading |
| 14 | M6 | Python for Quant Finance: yfinance, pandas, and the Backtesting Loop |
| 15 | M6 | End-to-End Workflow: From Idea to Validated Strategy |

---

### Assignments and Assessment

#### Component Breakdown

| Component | Weight | Description |
|-----------|--------|-------------|
| Module Quizzes (×6) | 30% | 5-question multiple-choice quiz after each module |
| Reflection Sets (×6) | 40% | 4–5 short-answer reflections per module, submitted in writing |
| Final Synthesis Essay | 30% | 1,000–1,500 word essay on backtesting's power and limitations |
| **Total** | **100%** | |

#### Grading Scale

| Grade | Range |
|-------|-------|
| A | 90–100% |
| B | 80–89% |
| C | 70–79% |
| D | 60–69% |
| F | Below 60% |

#### Assignment Policies

- **Module Quizzes** are completed individually, no time limit, one attempt per quiz.
- **Reflection Sets** must be completed in your own words. Each prompt requires a minimum of 100 words. Model answer outlines are provided after submission to support self-assessment.
- **Final Essay** is submitted at the end of Week 15. Late submissions are accepted up to 72 hours late at a 10% per day penalty. Extensions must be requested before the deadline.

---

### Academic Policies

**Academic Integrity:** All work submitted must be your own. Collaboration on reflections and the final essay is not permitted. You may discuss concepts with classmates, but written answers must be independent. Use of AI tools to complete submitted work is prohibited unless explicitly authorized.

**Accessibility:** Students requiring accommodations should contact the instructor within the first two weeks of the term. All course materials are available in alternative formats upon request.

**Attendance:** Given the cumulative nature of quantitative content, regular engagement with course materials is strongly recommended. Students who fall more than one module behind may find the subsequent material significantly more difficult.

**Communication:** For questions on course content or grading, allow 48 hours for a response. Complex questions about strategy design or Python implementation are best addressed during office hours or scheduled working sessions.

---

### A Note on Practical Application

This course introduces quantitative trading in an educational context. Quantitative strategies require rigorous validation before deployment with real capital. Nothing in this course constitutes financial advice. The final backtesting project uses historical data for learning purposes only. Real-world trading involves significant financial risk, and students should not apply the methods learned in this course with live capital until they have substantially expanded their knowledge and practiced extensive out-of-sample validation.
