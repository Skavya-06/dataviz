import assert from 'node:assert/strict';
import { test } from 'node:test';
// @ts-expect-error The coverage script is plain JavaScript.
import { aggregate } from '../scripts/coverage-report.mjs';
const counts = (total: number, covered: number) => ({ total: Object.fromEntries(
  ['lines', 'statements', 'functions', 'branches'].map((metric) => [metric, { total, covered, skipped: 0 }]),
) });
test('coverage is weighted by code counts, not package percentages', () => {
  assert.deepEqual(aggregate([counts(10, 10), counts(90, 0)]).summary.lines,
    { total: 100, covered: 10, skipped: 0, pct: 10 });
});
test('missing and invalid coverage must not publish a successful report', () => {
  assert.throws(() => aggregate([]));
  assert.throws(() => aggregate([{}]));
  assert.throws(() => aggregate([counts(10, 11)]));
});
test('zero-count metrics do not produce NaN', () => {
  assert.equal(aggregate([counts(0, 0)]).summary.branches.pct, 100);
});
