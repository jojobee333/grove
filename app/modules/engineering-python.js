// Run a learner's local draft in a disposable worker so an infinite loop can be stopped.
self.onmessage = async ({data: {code, tests}}) => {
  try {
    const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/';
    importScripts(indexURL + 'pyodide.js');
    const py = await self.loadPyodide({indexURL});
    const results = [];
    for (const t of tests) {
      const actual = String(py.runPython(code + '\nstr(solve(' + t.input + '))'));
      results.push(actual === t.expected_output ? 'Pass · ' + t.input :
        'Check ' + t.input + ' · expected ' + t.expected_output + ' · got ' + actual);
    }
    self.postMessage({results: results.join('\n')});
  } catch (e) {
    self.postMessage({error: e.message || 'Could not run Python. Check the connection and try again.'});
  }
};
