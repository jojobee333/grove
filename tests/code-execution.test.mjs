#!/usr/bin/env node
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  detectFunctionName,
  evalJavaScript,
  renderTestResults,
} from '../app/modules/code-execution.js';

test('detectFunctionName finds python def name', () => {
  const code = 'def fibonacci(n):\n    return n';
  assert.equal(detectFunctionName(code, 'python'), 'fibonacci');
});

test('detectFunctionName finds rust fn name', () => {
  const code = 'pub fn sum(a: i32, b: i32) -> i32 { a + b }';
  assert.equal(detectFunctionName(code, 'rust'), 'sum');
});

test('detectFunctionName finds javascript function declaration', () => {
  const code = 'function add(a, b) { return a + b; }';
  assert.equal(detectFunctionName(code, 'javascript'), 'add');
});

test('detectFunctionName finds javascript const-assigned arrow function', () => {
  const code = 'const multiply = (a, b) => a * b;';
  assert.equal(detectFunctionName(code, 'javascript'), 'multiply');
});

test('evalJavaScript evaluates happy path test cases', async () => {
  const code = 'function add(a, b) { return a + b; }';
  const testCases = [
    { name: 'adds small ints', input: '1, 2', expected_output: '3', visibility: 'visible' },
    { name: 'adds negatives', input: '-2, 1', expected_output: '-1', visibility: 'visible' },
  ];
  const results = await evalJavaScript(code, testCases, 'add');
  assert.equal(results.length, 2);
  assert.equal(results.every(r => r.passed), true);
});

test('evalJavaScript reports execution errors per-case', async () => {
  const code = 'function boom() { throw new Error("bad"); }';
  const testCases = [
    { name: 'throws', input: '', expected_output: 'x', visibility: 'visible' },
  ];
  const results = await evalJavaScript(code, testCases, 'boom');
  assert.equal(results[0].passed, false);
  assert.match(results[0].actual, /Error:/);
});

test('renderTestResults includes summary and hidden marker', () => {
  const html = renderTestResults([
    { name: 'v', passed: true, actual: '1', expected: '1', visibility: 'visible' },
    { name: 'h', passed: false, actual: '0', expected: '1', visibility: 'hidden' },
  ]);
  assert.match(html, /1\/2 tests passed/);
  assert.match(html, /\(hidden\)/);
});
