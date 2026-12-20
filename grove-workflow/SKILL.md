---
name: grove-workflow
description: >-
  Run the full Grove pipeline: identify something worth learning, research it, build a course, retain it
  through spaced repetition. Use when the user says "grove", "make a course", "research to course",
  "study this", or "I want to learn X properly".
argument-hint: "Topic to learn via Grove"
user-invocable: true
---

# Skill: Grove Workflow

Run the full Grove pipeline: identify something worth learning → research it → build a course → retain it through spaced repetition. Be disciplined; do not start new courses without finishing active ones.

---

## Pipeline

### Step 1 — Is this worth a full course?
Ask:
- Will I use this knowledge for more than one project?
- Is this a foundational concept or a one-time lookup?
- Is this connected to a monetizable skill?

If 2+ are yes → proceed to full pipeline. Otherwise → document in Notion and skip Grove.

---

### Step 2 — Research Brief
```
Gather: official docs, tutorials, expert sources (3–5 minimum)
Write:  one-page brief covering core concepts, subtopics, and open questions
Output: Grove-ready research document
```

---

### Step 3 — Course Generation
Feed the brief into Grove. Review and approve:
- Course title and module structure (3–5 modules ideal)
- Learning objectives per module
- Flashcard candidates flagged

---

### Step 4 — Active Learning
Work through the course:
- One module per sitting (do not skip ahead)
- After each module: 3-bullet summary in Notion
- Complete all quizzes/assessments before moving on

---

### Step 5 — Retention
- Complete the generated flashcard deck
- Schedule spaced repetition sessions in Notion
- Review deck weekly until retention is solid

---

## Output Format

```markdown
## Grove Course: [Title]

### Status
[ ] Research brief written
[ ] Course generated
[ ] Modules completed: 0 / N
[ ] Assessments passed
[ ] Flashcard deck active
[ ] Retention schedule in Notion

### Notes
- ...
```

---

## Behavioural Notes
- Cap active courses at 2 — more than that and nothing gets finished
- If a course has been untouched for 2 weeks, surface it in daily startup
- Always connect the course to a project or goal — learning in isolation fades
