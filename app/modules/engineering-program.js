import { escapeHtml as esc } from './views/card-review-view.js';
import { simpleMarkdown } from './markdown.js';

export const storageKey = 'grove_engineering_mastery_v1';
const skills = ['Coding', 'Testing', 'System design', 'Operations', 'Communication'];
const startCode = 'def solve(x):\n    pass\n';
export function schedule(data) {
  let n = 0;
  return data.phases.flatMap((p, phase) => p.weeks.map((w, index) => ({
    ...w, phase, n: ++n, last: index === p.weeks.length - 1
  })));
}

export function complete(week, record = {}) {
  return !!(record.python && record.project && record.review && record.note?.trim() &&
    (!week.last || record.gate));
}

export function mockPassed(scores = {}) {
  return skills.every(s => scores[s] === 2);
}

export function dueWeeks(state, now = Date.now()) {
  return Object.keys(state.weeks).map(Number)
    .filter(n => state.weeks[n].retry && state.weeks[n].retry <= now)
    .sort((a,b) => state.weeks[a].retry - state.weeks[b].retry);
}

function run(code, tests) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./engineering-python.js', import.meta.url));
    const finish = (fn, value) => {
      clearTimeout(timer);
      worker.terminate();
      fn(value);
    };
    const timer = setTimeout(() => finish(reject, Error('Execution timed out. Check loops and the Python download.')), 60000);
    worker.onerror = () => finish(reject, Error('Python could not start. Check your connection or use local Python.'));
    worker.onmessage = ({data}) => data.error ? finish(reject, Error(data.error)) : finish(resolve, data.results);
    worker.postMessage({code, tests});
  });
}

export function problemHTML(task, id, draft) {
  const sample = task.tests[0];
  return `<h3>Problem ${id} · ${esc(task.title)}</h3>
    <p>${esc(task.prompt)} Write <code>solve(x)</code> with one input. Return the result.</p>
    <pre>solve(${esc(sample.input)}) → ${esc(sample.expected_repr)}</pre>
    <details><summary>Hint after your first attempt</summary><p>${esc(task.hint)}</p></details>
    <label for="eng-code">Python draft</label>
    <textarea id="eng-code" spellcheck="false" rows="8">${esc(draft ?? startCode)}</textarea>
    <button type="button" class="btn btn-primary" id="eng-run">Run 3 checks</button>
    <small>First run downloads Python. Use synthetic data.</small>
    <pre role="status" id="eng-output"></pre>
    <details><summary>After solving · compare your approach</summary>
    <p>Check the smallest input, a boundary and a counterexample of your own. Explain the work saved and extra memory used. Compare against the small-input reference, which may use brute force.</p>
    <pre id="eng-reference"></pre></details>`;
}

export async function mountEngineering(main) {
  const url = new URL('../../curriculum/engineering-mastery/program.json', import.meta.url);
  const res = await fetch(url);
  if (!res.ok) throw Error('Program unavailable');
  const data = await res.json();
  const weeks = schedule(data);
  let state;
  try { state = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  if (!state || typeof state !== 'object' || Array.isArray(state)) state = {};
  for (const key of ['weeks','drafts','mocks']) {
    if (!state[key] || typeof state[key] !== 'object') state[key] = {};
  }
  const first = weeks.find(w => !complete(w,state.weeks[w.n]))?.n ?? weeks.length;
  let n = Number(location.hash.slice(1)) || first;
  if (!weeks[n-1]) n = first;
  const by = id => main.querySelector('#eng-' + id);
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      by('saved').textContent = 'Saved in this browser · included in Grove backups';
    } catch { by('saved').textContent = 'Storage unavailable. Copy your work before leaving.'; }
  }
  function go(i) {
    if (!weeks[i-1]) return;
    n = i;
    history.replaceState(null,'','#'+n);
    draw();
    main.scrollIntoView({block:'start'});
  }
  function draw() {
    const w = weeks[n-1], phase = data.phases[w.phase], g = w.guide;
    const rec = state.weeks[n] ||= {};
    const check = (k,title) => `<label><input type="checkbox" data-check="${k}" ${rec[k]?'checked':''}> ${title}</label>`;
    const options = data.phases.map((p,i) => `<optgroup label="${esc(p.title)}">${weeks.filter(t=>t.phase===i).map(t=>`<option value="${t.n}" ${t.n===n?'selected':''}>${t.n}. ${esc(t.name)}</option>`).join('')}</optgroup>`).join('');
    main.innerHTML = `<section class="eng">
      <a href="?">← All Grove courses</a>
      <h1>Software Engineering Mastery</h1>
      <div class="eng-line"><strong id="eng-count"></strong><span>3 hours per week</span></div>
      <progress id="eng-bar" max="${weeks.length}"></progress>
      <div class="eng-line"><button class="btn" id="eng-prev" aria-label="Previous week" ${n===1?'disabled':''}>←</button>
      <select id="eng-week" aria-label="Study week">${options}</select>
      <button class="btn" aria-label="Next week" id="eng-next" ${n===weeks.length?'disabled':''}>→</button></div>
      <p id="eng-saved" role="status"></p>
      <div id="eng-due"></div>
      <div class="card"><strong>Phase ${w.phase+1} · ${esc(phase.title)}</strong>
      <h2>Week ${n} · ${esc(w.name)}</h2><p>${esc(phase.project)}</p>
      <details ${w.last?'open':''}><summary>Phase demonstration</summary><p>${esc(phase.gate)}</p></details></div>
      <div class="card"><strong>01 · Python · 60 min</strong>
      <p>Spend 10 minutes on a cold retry, 40 solving without hints and 10 testing. Start with brute force, then justify a better time or space cost.</p>
      <label>Practice set <select id="eng-drill"><option value="${n}">Weekly challenge</option>
      ${data.problems.slice(weeks.length).map((_,i)=>`<option value="${weeks.length+i+1}">Reserve mock ${i+1}</option>`).join('')}</select></label>
      <div id="eng-problem"></div>
      ${check('python','I solved the task and explained the tradeoff without hints.')}</div>
      <div class="card"><strong>02 · Engineering lab · 60 min</strong>
      <p>${esc(w.build)}</p>
      ${g.slug?`<details id="eng-reading"><summary>Read in Grove · ${esc(g.topic)}</summary>
      <p><a target="_blank" rel="noopener" href="?course=${encodeURIComponent(g.slug)}">${esc(g.title)} ↗</a> · ${g.lesson}</p>
      <div class="lesson-body" id="eng-text"></div></details>`:`<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.title)} ↗</a>`}
      <p>Use the reference for 15 minutes and build for 45. Continue unfinished work next session. Program readings leave course completion unchanged.</p>
      ${check('project','I produced the change or design.')}</div>
      <div class="card"><strong>03 · Test and explain · 60 min</strong>
      <p>${esc(w.prove)}</p>
      <label for="eng-note">Evidence · test, measurement, decision or commit</label>
      <textarea id="eng-note" rows="4" placeholder="What failed? What changed? How did you verify it?">${esc(rec.note||'')}</textarea>
      ${check('review','I can reproduce the result and explain a limitation.')}
      ${w.last?check('gate','I demonstrated the phase goal independently.'):''}
      <button class="btn" id="eng-retry">${rec.retry?'Reschedule':'Schedule'} cold retry in 7 days</button>
      <span id="eng-date"></span><button id="eng-clear" class="btn" hidden>Retry passed</button>
      <p role="status" id="eng-status"></p></div>
      <details class="card" ${n>=87?'open':''}><summary>Readiness · two mock interviews</summary>
      <p>Use different unseen prompts for A and B. Score 0 for missing evidence, 1 for help and 2 for independent work. Use the week notes for artifacts. A self-rating is a practice signal, never a hiring guarantee.</p>
      ${['A','B'].map(k=>`<fieldset><legend>Loop ${k}</legend>${skills.map(s=>`<label>${s}<select data-loop="${k}" data-skill="${s}">${['0 · Missing','1 · Assisted','2 · Independent'].map((title,i)=>`<option value="${i}" ${state.mocks[k]?.[s]===i?'selected':''}>${title}</option>`).join('')}</select></label>`).join('')}</fieldset>`).join('')}
      <p role="status" id="eng-result"></p></details>
      <button class="btn btn-primary" id="eng-resume">First unfinished week</button></section>`;
    const refresh = () => {
      const count = weeks.filter(t=>complete(t,state.weeks[t.n])).length;
      by('count').textContent = count+' of '+weeks.length+' weeks self-assessed';
      by('bar').value = count;
      by('status').textContent = complete(w,rec)?'Week complete':'Complete the checks and add evidence to finish this week.';
      by('date').textContent = rec.retry?'Due '+new Date(rec.retry).toLocaleDateString():'';
      by('clear').hidden = !rec.retry || rec.retry > Date.now();
      by('due').replaceChildren();
      for (const i of dueWeeks(state)) {
        const b=document.createElement('button');
        b.textContent='Retry week '+i;
        b.className='btn';
        b.onclick=()=>go(i);
        by('due').append(b);
      }
      const passed = ['A','B'].filter(k=>mockPassed(state.mocks[k])).length;
      by('result').textContent = passed+' of 2 independent loops. '+(passed===2?'Ask a peer to challenge a new design.':'Repeat any assisted task with a fresh prompt.');
      by('resume').disabled=count===weeks.length;
    };
    by('week').onchange=e=>go(Number(e.target.value));
    by('next').onclick=()=>go(n+1);
    by('prev').onclick=()=>go(n-1);
    by('resume').onclick=()=>go(weeks.find(t=>!complete(t,state.weeks[t.n]))?.n);
    by('note').oninput=e=>{rec.note=e.target.value;save();refresh()};
    by('retry').onclick=()=>{rec.retry=Date.now()+7*86400000;save();refresh()};
    by('clear').onclick=()=>{delete rec.retry;save();refresh()};
    main.querySelectorAll('[data-check]').forEach(el=>el.onchange=()=>{rec[el.dataset.check]=el.checked;save();refresh()});
    main.querySelectorAll('[data-loop]').forEach(el=>el.onchange=()=>{
      (state.mocks[el.dataset.loop] ||= {})[el.dataset.skill]=Number(el.value);
      save();refresh();
    });
    const reading=by('reading');
    if (reading) reading.ontoggle=async()=>{
      const target=reading.querySelector('.lesson-body');
      if (!reading.open || target.textContent) return;
      target.textContent='Loading lesson…';
      try {
        const course=await (await fetch(new URL('../'+g.slug+'/bundle.json',url))).json();
        if (!course.lessons?.[g.lesson]) throw Error('Lesson missing');
        target.innerHTML=simpleMarkdown(course.lessons[g.lesson]);
      } catch { target.textContent='Open the full course above to find this reading.'; }
    };
    function drill() {
      const id=Number(by('drill').value), task=data.problems[id-1];
      by('problem').innerHTML=problemHTML(task,id,state.drafts[id]);
      const input=by('code'), button=by('run'), output=by('output');
      const ref=by('reference');
      ref.parentElement.ontoggle=async()=>{
        if (!ref.parentElement.open || ref.textContent) return;
        try {
          const response=await fetch(new URL('reference.py',url));
          if (!response.ok) throw Error();
          const text=await response.text();
          const fn='def solve_'+String(id).padStart(3,'0')+'(';
          const start=text.indexOf(fn);
          if (start<0) throw Error();
          const snippet=text.slice(start).split('\ndef solve_')[0].split('\nif __name__')[0];
          ref.textContent=snippet.trim();
          const link=document.createElement('a');
          link.href=new URL('reference.py',url).href;
          link.target='_blank';
          link.rel='noopener';
          link.textContent='All reference functions and helpers ↗';
          ref.after(link);
        } catch {ref.textContent='Reference unavailable. See reference.py in the program folder.';}
      };
      input.oninput=()=>{state.drafts[id]=input.value;save();output.textContent=''};
      button.onclick=async()=>{
        button.disabled=true;input.readOnly=true;output.textContent='Running Python…';
        try { output.textContent=await run(input.value,task.tests); }
        catch(e) {output.textContent=e.message;}
        finally {button.disabled=false;input.readOnly=false;}
      };
    }
    by('drill').onchange=drill;
    drill();refresh();
  }
  draw();
}
