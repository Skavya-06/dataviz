import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseTests } from './testSource';

const source = `
describe('outer', () => {
  it('runs', () => { expect(true).toBe(true); });
  it.skip('skipped', () => {});
  test.skip('skipped test', () => {});
  it.todo('todo');
  xit('xit', () => {});
  xtest('xtest', () => {});
  it.each([1, 2])('table %s', () => {});
  it.each([1, 2]).skip('table skipped', () => {});
  describe.skip('skipped scope', () => {
    it('inside skipped describe', () => {});
    describe('nested', () => {
      test('nested inside', () => {});
    });
  });
  xdescribe('xdescribe scope', () => {
    it('inside xdescribe', () => {});
  });
  describe('running scope', () => {
    it.skip('skipped in running', () => {});
    test('runs in scope', () => {});
  });
});
it('snapshot', () => { expect(x).toMatchCanvasSnapshot(); });
`;

describe('parseTests', () => {
  let dir: string;
  let file: string;

  beforeAll(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'test-source-'));
    file = path.join(dir, 'sample.test.ts');
    writeFileSync(file, source);
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('records the full name, snapshot assertion, line and skipped state of each test', () => {
    expect(parseTests(file)).toEqual([
      { fullName: 'outer runs', name: 'runs', snapshot: false, skipped: false, line: 3 },
      { fullName: 'outer skipped', name: 'skipped', snapshot: false, skipped: true, line: 4 },
      { fullName: 'outer skipped test', name: 'skipped test', snapshot: false, skipped: true, line: 5 },
      { fullName: 'outer todo', name: 'todo', snapshot: false, skipped: true, line: 6 },
      { fullName: 'outer xit', name: 'xit', snapshot: false, skipped: true, line: 7 },
      { fullName: 'outer xtest', name: 'xtest', snapshot: false, skipped: true, line: 8 },
      { fullName: 'outer table %s', name: 'table %s', snapshot: false, skipped: false, line: 9 },
      { fullName: 'outer table skipped', name: 'table skipped', snapshot: false, skipped: true, line: 10 },
      {
        fullName: 'outer skipped scope inside skipped describe',
        name: 'inside skipped describe',
        snapshot: false,
        skipped: true,
        line: 12,
      },
      {
        fullName: 'outer skipped scope nested nested inside',
        name: 'nested inside',
        snapshot: false,
        skipped: true,
        line: 14,
      },
      {
        fullName: 'outer xdescribe scope inside xdescribe',
        name: 'inside xdescribe',
        snapshot: false,
        skipped: true,
        line: 18,
      },
      {
        fullName: 'outer running scope skipped in running',
        name: 'skipped in running',
        snapshot: false,
        skipped: true,
        line: 21,
      },
      {
        fullName: 'outer running scope runs in scope',
        name: 'runs in scope',
        snapshot: false,
        skipped: false,
        line: 22,
      },
      { fullName: 'snapshot', name: 'snapshot', snapshot: true, skipped: false, line: 25 },
    ]);
  });
});
