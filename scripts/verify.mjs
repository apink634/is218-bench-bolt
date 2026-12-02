import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const fast = process.argv.includes('--fast');
const script = fast ? 'verify:fast' : 'verify';
const checks = [
  { name: 'ESLint', script: 'lint', expected: '0 errors', pass: '0 errors' },
  { name: 'TypeScript + svelte-check', script: 'check', expected: '0 errors and warnings', pass: '0 errors and warnings' },
  { name: 'Vitest unit tests', script: 'test:unit', expected: 'All tests pass', pass: 'All unit tests passed' },
  { name: 'Production build', script: 'build', expected: 'Build succeeds', pass: 'Build succeeded' },
  { name: 'Playwright E2E', script: 'test:e2e', expected: 'All tests pass', pass: 'All browser tests passed', fullOnly: true },
  { name: 'Axe accessibility', script: 'test:a11y', expected: '0 violations', pass: '0 violations', fullOnly: true },
];

let failed = false;
const results = [];

for (const check of checks) {
  if (failed) {
    results.push([check.name, '⏭️ Not run', '—', 'Skipped because an earlier check failed']);
    continue;
  }
  if (fast && check.fullOnly) {
    results.push([check.name, '⏭️ Not run (fast mode)', '—', 'Skipped in fast mode']);
    continue;
  }

  const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', check.script], {
    stdio: 'inherit',
  });
  if (result.status === 0) {
    results.push([check.name, '✅ Pass', check.expected, check.pass]);
  } else {
    failed = true;
    const reason = result.error?.message ?? (result.signal
      ? `Terminated by ${result.signal}`
      : `npm run ${check.script} exited with status ${result.status}; see command output`);
    results.push([check.name, '❌ Fail', check.expected, reason.replace(/[|\r\n]/g, ' ')]);
  }
}

const { GITHUB_WORKFLOW, GITHUB_EVENT_NAME, GITHUB_SHA, GITHUB_STEP_SUMMARY, VERIFY_CONTEXT } = process.env;
let context = `Local run (\`npm run ${script}\`)`;
if (GITHUB_WORKFLOW) {
  context = `CI: ${GITHUB_WORKFLOW} (${GITHUB_EVENT_NAME}, ${GITHUB_SHA.slice(0, 7)})`;
} else if (VERIFY_CONTEXT === 'pre-commit') {
  context = 'Local run (pre-commit hook)';
}

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'short',
});
const parts = Object.fromEntries(formatter.formatToParts().map(({ type, value }) => [type, value]));
const timestamp = `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} ${parts.timeZoneName}`;
const entry = [
  '',
  `## ${timestamp} — ${context}`,
  '',
  '| Check | Result | Expected | Observed |',
  '|---|---|---|---|',
  ...results.map((row) => `| ${row.join(' | ')} |`),
  '',
  `**Overall: ${failed ? '❌ Fail' : '✅ Pass'}**`,
  '',
].join('\n');

appendFileSync(new URL('../TEST-RESULTS.md', import.meta.url), entry);
if (GITHUB_STEP_SUMMARY) {
  appendFileSync(GITHUB_STEP_SUMMARY, entry);
}
process.exitCode = failed ? 1 : 0;
