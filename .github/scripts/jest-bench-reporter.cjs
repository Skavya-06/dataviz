// Adapt Jest results to the Playwright JSON schema understood by Grafana Bench.
const fs = require('node:fs');
const path = require('node:path');

function convert(results, rootDir) {
  const specs = [];
  let expected = 0;
  let unexpected = 0;
  let skipped = 0;
  for (const file of results.testResults) {
    const relative = path.relative(rootDir, file.testFilePath).split(path.sep).join('/');
    const assertions = file.testResults.length ? file.testResults : file.testExecError ? [{
      fullName: '[suite setup]', status: 'failed', failureMessages: [file.failureMessage || file.testExecError.message],
    }] : [];
    for (const test of assertions) {
      const status = test.status === 'passed' ? 'expected' : test.status === 'failed' ? 'unexpected' : 'skipped';
      if (status === 'expected') expected++;
      else if (status === 'unexpected') unexpected++;
      else skipped++;
      specs.push({
        title: `${relative}: ${test.fullName}`,
        file: relative,
        line: test.location?.line || 0,
        column: test.location?.column || 0,
        tests: [{
          projectId: '.', status,
          results: [{
            startTime: new Date(file.perfStats.start).toISOString(),
            duration: test.duration || 0,
            error: { message: (test.failureMessages || []).join('\n') },
          }],
        }],
      });
    }
  }
  return {
    config: { projects: [{ id: '.', testDir: '.' }] },
    suites: [{ specs }],
    stats: {
      startTime: new Date(results.startTime).toISOString(),
      duration: Math.max(0, ...results.testResults.map((file) => file.perfStats.end - results.startTime)),
      expected, unexpected, skipped, flaky: 0,
    },
  };
}

class BenchReporter {
  constructor(config) { this.rootDir = config.rootDir; }
  onRunComplete(_contexts, results) {
    const output = process.env.BENCH_RESULTS_DIR;
    if (!output) return;
    const name = JSON.parse(fs.readFileSync(path.join(this.rootDir, 'package.json'), 'utf8')).name;
    fs.mkdirSync(output, { recursive: true });
    fs.writeFileSync(path.join(output, `${name.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`), JSON.stringify(convert(results, this.rootDir)));
  }
}
module.exports = BenchReporter;
module.exports.convert = convert;
