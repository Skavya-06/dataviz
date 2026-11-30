import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
const { convert } = createRequire(import.meta.url)('../scripts/jest-bench-reporter.cjs');

test('exports stable identities, outcomes, durations, and setup failures', () => {
  const report = convert({ startTime: 1000, testResults: [
    { testFilePath: '/checkout/src/a.test.ts', perfStats: { start: 1010, end: 1100 }, testResults: [
      { fullName: 'group passes', status: 'passed', duration: 12 },
      { fullName: 'group fails', status: 'failed', duration: 7, failureMessages: ['expected 1, received 2'] },
      { fullName: 'group skipped', status: 'pending' },
      { fullName: 'group todo', status: 'todo' },
    ] },
    { testFilePath: '/checkout/src/b.test.ts', perfStats: { start: 1010, end: 1200 }, testResults: [], testExecError: { message: 'cannot load module' } },
  ] }, '/checkout');
  assert.deepEqual(report.stats, { startTime: '1970-01-01T00:00:01.000Z', duration: 200, expected: 1, unexpected: 2, skipped: 2, flaky: 0 });
  assert.equal(report.suites[0].specs[0].title, 'src/a.test.ts: group passes');
  assert.equal(report.suites[0].specs[0].tests[0].results[0].duration, 12);
  assert.equal(report.suites[0].specs[1].tests[0].results[0].error.message, 'expected 1, received 2');
  assert.equal(report.suites[0].specs[4].tests[0].status, 'unexpected');
  assert.equal(report.suites[0].specs[4].tests[0].results[0].error.message, 'cannot load module');
  assert.ok(!JSON.stringify(report).includes('/checkout'));
});
