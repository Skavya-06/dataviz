import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function aggregate(summaries) {
  if (summaries.length === 0) throw new Error('No coverage summaries found');
  const summary = {};
  for (const metric of ['lines', 'statements', 'functions', 'branches']) {
    let total = 0;
    let covered = 0;
    for (const report of summaries) {
      const counts = report.total?.[metric];
      if (!counts || !Number.isFinite(counts.total) || !Number.isFinite(counts.covered) ||
          counts.total < 0 || counts.covered < 0 || counts.covered > counts.total) {
        throw new Error(`Invalid ${metric} coverage counts`);
      }
      total += counts.total;
      covered += counts.covered;
    }
    summary[metric] = { total, covered, pct: total === 0 ? 100 : covered / total * 100 };
  }
  return { summary };
}

function main() {
  const workspace = path.resolve('plugins');
  const output = path.resolve(process.argv[2]);
  const listed = spawnSync('pnpm', ['list', '--recursive', '--depth', '-1', '--json'], {
    cwd: workspace, encoding: 'utf8',
  });
  if (listed.status !== 0) throw new Error(listed.stderr || 'Could not list workspace packages');
  const packages = JSON.parse(listed.stdout).filter((pkg) => pkg.path !== workspace && pkg.name !== 'grafana-workspace');
  const summaries = [];
  for (const pkg of packages) {
    if (!fs.existsSync(path.join(pkg.path, 'jest.config.js'))) {
      throw new Error(`Missing Jest configuration for ${pkg.name}`);
    }
    const directory = path.join(output, pkg.name.replace(/[^a-zA-Z0-9_-]/g, '_'));
    fs.rmSync(directory, { recursive: true, force: true });
    const result = spawnSync('pnpm', ['exec', 'jest', '--ci', '--watch=false', '--runInBand',
      '--coverage', '--coverageProvider=babel', '--coverageReporters=json-summary',
      `--coverageDirectory=${directory}`,
      '--collectCoverageFrom=src/**/*.{js,jsx,ts,tsx}',
      '--collectCoverageFrom=!src/**/*.d.ts',
      '--collectCoverageFrom=!src/**/*.{test,spec,jest}.{js,jsx,ts,tsx}',
      '--collectCoverageFrom=!src/**/{__tests__,__mocks__,test}/**',
    ], { cwd: pkg.path, stdio: 'inherit' });
    if (result.status !== 0) throw new Error(`Coverage tests failed for ${pkg.name}`);
    summaries.push(JSON.parse(fs.readFileSync(path.join(directory, 'coverage-summary.json'), 'utf8')));
  }
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, 'coverage-summary.json'), JSON.stringify(aggregate(summaries), null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
