// Local evidence evaluator. It never contacts GitHub or executes PR code.
import { error, log } from 'node:console';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { assessPullRequest } from './policy.mjs';

const [, , configPath, evidencePath] = process.argv;
if (!configPath || !evidencePath) {
  error('Usage: node review.mjs TRUSTED_CONFIG.json EVIDENCE.json');
  process.exitCode = 2;
} else {
  try {
    const load = (path) => JSON.parse(readFileSync(path, 'utf8'));
    const audit = assessPullRequest(load(configPath), load(evidencePath));
    log(JSON.stringify(audit, null, 2));
    if (audit.decision !== 'CONDITIONAL-MERGE-ELIGIBLE') {
      process.exitCode = 1;
    }
  } catch {
    error('Unable to read or evaluate trusted review evidence');
    process.exitCode = 2;
  }
}
