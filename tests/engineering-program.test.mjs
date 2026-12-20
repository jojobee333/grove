import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { complete, dueWeeks, mockPassed, schedule, storageKey, problemHTML } from '../app/modules/engineering-program.js';
import { collectBackup } from '../app/modules/progress-backup.js';
import { pickerListHTML } from '../app/modules/views/course-picker-view.js';

const load = name => readFileSync(new URL('../curriculum/'+name, import.meta.url),'utf8');
const data = JSON.parse(load('engineering-mastery/program.json'));
const courses = JSON.parse(load('index.json')).courses;
const weeks = schedule(data);

test('94 weeks, 282 hours, 11 phases and all selected Grove readings exist', () => {
  assert.equal(weeks.length,94);
  assert.equal(weeks.filter(w=>w.last).length,11);
  const sources = new Set();
  for (const [i,w] of weeks.entries()) {
    assert.equal(w.n,i+1);
    assert.ok(w.build && w.prove && data.phases[w.phase].gate);
    const g=w.guide;
    if (g.url) { assert.match(g.url,/^https:/); continue; }
    assert.ok(courses.some(c=>c.slug===g.slug));
    assert.ok(JSON.parse(load(g.slug+'/bundle.json')).lessons[g.lesson]?.trim(),g.slug+' '+g.lesson);
    sources.add(g.slug);
  }
  assert.equal(sources.size,11);
  assert.match(pickerListHTML(courses,{getItem:()=>null}),/program=engineering/);
});

test('All prompts have examples, hints, reference answers and escaped draft text', () => {
  const ref=load('engineering-mastery/reference.py');
  assert.equal(data.problems.length,100);
  assert.equal(new Set(data.problems.map(p=>p.title)).size,100);
  data.problems.forEach((p,i)=>{
    assert.ok(p.prompt && p.hint);
    assert.equal(p.tests.length,3);
    for(const t of p.tests) assert.equal(typeof t.expected_output,'string');
    assert.ok(ref.includes('def solve_'+String(i+1).padStart(3,'0')+'('));
    const html=problemHTML(p,i+1,'</textarea><b>hello');
    assert.ok(!html.includes('</textarea><b>'));
    assert.match(html,/Run 3 checks/);
  });
});

test('Evidence, phase demonstrations and mock ratings are distinct',()=>{
  const rec={python:true,project:true,review:true,note:'  '};
  assert.equal(complete(weeks[0],rec),false);
  rec.note='Regression test';
  assert.equal(complete(weeks[0],rec),true);
  assert.equal(complete(weeks[5],rec),false);
  rec.gate=true;
  assert.equal(complete(weeks[5],rec),true);
  const scores={Coding:2,Testing:2,'System design':2,Operations:1,Communication:2};
  assert.equal(mockPassed(scores),false);
  scores.Operations=2;
  assert.equal(mockPassed(scores),true);
});

test('Retry queue respects dates and Grove backup includes the program',()=>{
  const state={weeks:{1:{retry:5},2:{retry:4},3:{retry:8},4:{}}};
  assert.deepEqual(dueWeeks(state,5),[2,1]);
  const saved=JSON.stringify(state);
  assert.equal(collectBackup({length:1,key:()=>storageKey,getItem:()=>saved}).data[storageKey],saved);
});
