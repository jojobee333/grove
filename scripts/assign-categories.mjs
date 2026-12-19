// One-off helper: stamps category and tags onto course.json and curriculum/index.json.
import fs from 'node:fs';
import path from 'node:path';

const MAP = {
  'python-scripting-best-practices': ['Programming & Languages', ['python']],
  'typescript-javascript-course': ['Programming & Languages', ['typescript', 'javascript']],
  'rust-for-programmers': ['Programming & Languages', ['rust']],
  'test-driven-development-in-python': ['Testing & Code Quality', ['python', 'tdd', 'testing']],
  'clean-code-mastery': ['Testing & Code Quality', ['refactoring']],
  'coding-algorithms-technical-interviews': ['Algorithms & Interviews', ['algorithms', 'interviews']],
  'architectural-styles-for-software-systems': ['Architecture & Design', ['architecture']],
  'comprehensive-low-level-system-design-patterns': ['Architecture & Design', ['design-patterns']],
  'enterprise-application-architecture-patterns-under-pressure': ['Architecture & Design', ['architecture', 'enterprise']],
  'meridian-tech-stack-mastery': ['Architecture & Design', ['meridian']],
  'meridian-rebuild-playbook': ['Architecture & Design', ['meridian']],
  'github-copilot-agentic-workflows-governance': ['AI & Agentic Development', ['copilot', 'governance']],
  'security-foundations': ['Security', ['security']],
  'options-fundamentals': ['Finance & Trading', ['options']],
  'options-strategies': ['Finance & Trading', ['options']],
  'options-automation': ['Finance & Trading', ['options', 'automation']],
  'quant-finance-trading': ['Finance & Trading', ['quant']],
  'qualitative-analysis': ['Research & Analysis', ['research']],
};

const root = path.resolve(import.meta.dirname, '..', 'curriculum');
const idxPath = path.join(root, 'index.json');
const idx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
for (const entry of idx.courses) {
  const m = MAP[entry.slug];
  if (!m) { console.warn('no category for', entry.slug); continue; }
  [entry.category, entry.tags] = m;
  const cp = path.join(root, entry.slug, 'course.json');
  if (fs.existsSync(cp)) {
    const c = JSON.parse(fs.readFileSync(cp, 'utf8'));
    c.category = m[0];
    c.tags = m[1];
    fs.writeFileSync(cp, JSON.stringify(c, null, 2) + '\n');
  }
}
fs.writeFileSync(idxPath, JSON.stringify(idx, null, 2) + '\n');
console.log('categorised', idx.courses.length);
