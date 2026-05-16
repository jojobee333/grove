#!/usr/bin/env node
/**
 * Grove Glossary Module Tests
 * Tests lookup(), searchTerms(), and listAll() — pure functions, no DOM.
 *
 * Run:  node tests/glossary.test.mjs
 */

import { test } from 'node:test';
import assert   from 'node:assert/strict';

import { lookup, searchTerms, listAll } from '../app/modules/glossary.js';

// ── Fixtures ──────────────────────────────────────────────────────────────────

const SAMPLE = [
  { term: 'Strike price',      definition: 'The price at which an option can be exercised.' },
  { term: 'Premium',           definition: 'The price paid or received for an options contract.' },
  { term: 'Delta',             definition: 'Rate of change of option price per $1 move in the underlying.' },
  { term: 'Implied volatility', definition: 'Market consensus forecast of future price movement embedded in option prices.' },
];

const EMPTY = [];

// ── lookup ────────────────────────────────────────────────────────────────────

test('lookup: exact match returns the term object', () => {
  const result = lookup(SAMPLE, 'Strike price');
  assert.ok(result !== null, 'Expected non-null result for known term');
  assert.equal(result.term, 'Strike price');
  assert.ok(result.definition.length > 0);
});

test('lookup: case-insensitive match', () => {
  const result = lookup(SAMPLE, 'strike price');
  assert.ok(result !== null, 'Should match regardless of case');
  assert.equal(result.term, 'Strike price');
});

test('lookup: unknown term returns null', () => {
  const result = lookup(SAMPLE, 'Gamma');
  assert.equal(result, null);
});

test('lookup: empty glossary returns null', () => {
  const result = lookup(EMPTY, 'Delta');
  assert.equal(result, null);
});

test('lookup: partial match does not count', () => {
  const result = lookup(SAMPLE, 'Strike');
  assert.equal(result, null, 'Partial term name should not match');
});

// ── searchTerms ───────────────────────────────────────────────────────────────

test('searchTerms: matches term name substring', () => {
  const results = searchTerms(SAMPLE, 'strike');
  assert.equal(results.length, 1);
  assert.equal(results[0].term, 'Strike price');
});

test('searchTerms: matches definition text', () => {
  const results = searchTerms(SAMPLE, 'exercised');
  assert.equal(results.length, 1);
  assert.equal(results[0].term, 'Strike price');
});

test('searchTerms: case-insensitive search', () => {
  const results = searchTerms(SAMPLE, 'DELTA');
  assert.equal(results.length, 1);
  assert.equal(results[0].term, 'Delta');
});

test('searchTerms: empty query returns all terms', () => {
  const results = searchTerms(SAMPLE, '');
  assert.equal(results.length, SAMPLE.length);
});

test('searchTerms: no match returns empty array', () => {
  const results = searchTerms(SAMPLE, 'xxxxxxx');
  assert.deepEqual(results, []);
});

test('searchTerms: query matching multiple terms returns all matches', () => {
  // 'price' appears in 'Strike price' and the definition of 'Premium'
  const results = searchTerms(SAMPLE, 'price');
  assert.ok(results.length >= 2, 'Should find multiple matches for "price"');
});

// ── listAll ───────────────────────────────────────────────────────────────────

test('listAll: returns all terms sorted alphabetically', () => {
  const results = listAll(SAMPLE);
  assert.equal(results.length, SAMPLE.length);
  for (let i = 0; i < results.length - 1; i++) {
    assert.ok(
      results[i].term.toLowerCase() <= results[i + 1].term.toLowerCase(),
      `Expected alphabetical order: "${results[i].term}" before "${results[i + 1].term}"`
    );
  }
});

test('listAll: empty glossary returns empty array', () => {
  const results = listAll(EMPTY);
  assert.deepEqual(results, []);
});

test('listAll: does not mutate the original array', () => {
  const original = [...SAMPLE];
  listAll(SAMPLE);
  assert.deepEqual(SAMPLE, original, 'listAll should not mutate the input array');
});
