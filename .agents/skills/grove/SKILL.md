---
name: grove
description: Route Grove curriculum requests to course creation, quiz regeneration, assessment authoring, independent review or validation.
---

Identify the course from curriculum/<slug>/course.json. If several match, ask for
the slug. Read the appropriate sibling SKILL.md below and follow it in this session.

- Refresh existing quizzes, including a request to improve questions in a course:
  grove-regenerate. Default to all existing quiz files, preserving the pretest.
- Draft new assessments only: grove-assess.
- Independent critique of a blind question packet: grove-assess-review.
- Check existing quizzes without editing: grove-validate.
- Full course creation: read the repository-root SKILL.md. Confirm the required
  Strata inputs and companion instructions exist before proceeding. Report any
  missing prerequisites. Quiz regeneration does not require the full creation chain.

Do not change course content for an explanation or an audit.
