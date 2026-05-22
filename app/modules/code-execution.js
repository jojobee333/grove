export function detectFunctionName(code, language) {
  const pattern = language === 'python'
    ? /^def\s+([a-zA-Z_]\w*)\s*\(/m
    : language === 'rust'
      ? /^(?:pub\s+)?fn\s+([a-zA-Z_]\w*)\s*\(/m
      : /^(?:function\s+([a-zA-Z_]\w*)|(?:const|let|var)\s+([a-zA-Z_]\w*)\s*=\s*(?:function|\())/m;
  const match = code.match(pattern);
  return match ? (match[1] || match[2]) : null;
}

export async function evalJavaScript(code, testCases, fnName) {
  const results = [];
  for (const tc of testCases) {
    try {
      const runner = new Function(`${code}\nreturn String(${fnName}(${tc.input}));`);
      const actual = runner();
      const passed = actual.trim() === String(tc.expected_output).trim();
      results.push({ name: tc.name, passed, actual, expected: tc.expected_output, visibility: tc.visibility });
    } catch (err) {
      results.push({ name: tc.name, passed: false, actual: `Error: ${err.message}`, expected: tc.expected_output, visibility: tc.visibility });
    }
  }
  return results;
}

export async function evalPython(code, testCases, fnName, options = {}) {
  const loadPyodideFn = options.loadPyodideFn || globalThis.loadPyodide;
  const results = [];
  let pyodide;
  try {
    pyodide = await loadPyodideFn();
  } catch {
    return testCases.map(tc => ({
      name: tc.name,
      passed: false,
      actual: 'Pyodide failed to load (check internet for first-time setup)',
      expected: tc.expected_output,
      visibility: tc.visibility,
    }));
  }
  for (const tc of testCases) {
    try {
      const script = `${code}\nstr(${fnName}(${tc.input}))`;
      const actual = pyodide.runPython(script);
      const passed = String(actual).trim() === String(tc.expected_output).trim();
      results.push({ name: tc.name, passed, actual: String(actual), expected: tc.expected_output, visibility: tc.visibility });
    } catch (err) {
      const msg = err.message?.split('\n').pop() || err.message;
      results.push({ name: tc.name, passed: false, actual: `Error: ${msg}`, expected: tc.expected_output, visibility: tc.visibility });
    }
  }
  return results;
}

export async function evalRust(code, testCases, fnName, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const testCalls = testCases
    .map(tc => `println!("{}", ${fnName}(${tc.input}));`)
    .join('\n    ');
  const wrapped = `${code}\n\nfn main() {\n    ${testCalls}\n}`;

  let stdout;
  try {
    const resp = await fetchImpl('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'stable',
        edition: '2021',
        mode: 'debug',
        crateType: 'bin',
        tests: false,
        code: wrapped,
      }),
    });
    if (!resp.ok) throw new Error(`Playground returned HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json.success) {
      const errLine = (json.stderr ?? '')
        .split('\nerror')
        .pop()
        ?.trim()
        .split('\n')[0] ?? json.stderr ?? 'Compile error';
      return testCases.map(tc => ({
        name: tc.name,
        passed: false,
        actual: `Compile error: ${errLine}`,
        expected: tc.expected_output,
        visibility: tc.visibility,
      }));
    }
    stdout = json.stdout ?? '';
  } catch (e) {
    return testCases.map(tc => ({
      name: tc.name,
      passed: false,
      actual: `Network error: ${e.message}`,
      expected: tc.expected_output,
      visibility: tc.visibility,
    }));
  }

  const lines = stdout.trimEnd().split('\n');
  return testCases.map((tc, i) => {
    const actual = (lines[i] ?? '').trim();
    const passed = actual === String(tc.expected_output).trim();
    return { name: tc.name, passed, actual, expected: tc.expected_output, visibility: tc.visibility };
  });
}

export function renderTestResults(results) {
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const allPassed = passed === total;
  const summaryClass = allPassed ? 'all-passed' : 'some-failed';
  const summaryIcon = allPassed ? '✓' : '✗';

  const rows = results.map(r => {
    const icon = r.passed ? '✓' : '✗';
    const cls = r.passed ? 'passed' : 'failed';
    const hidden = r.visibility === 'hidden' ? ' <span style="font-size:11px;opacity:0.6">(hidden)</span>' : '';
    const detail = r.passed
      ? ''
      : `<div style="font-size:11px;margin-top:2px;color:var(--muted)">Got: <code>${r.actual}</code> · Expected: <code>${r.expected}</code></div>`;
    return `<div class="test-result ${cls}">${icon} ${r.name}${hidden}${detail}</div>`;
  }).join('');

  return `
    <div class="test-result-summary ${summaryClass}">${summaryIcon} ${passed}/${total} tests passed</div>
    ${rows}
  `;
}
