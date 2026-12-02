// AG-M0-19: deterministic policy for a separate, trusted review host.
// No GitHub write calls, tokens, shell commands, or PR-supplied instructions.
export const POLICY_VERSION = 'ag-m0-19/v1-proposed';
export const REPOSITORY = 'ENOS-JASON/sound-generator';

const SHA = /^[a-f0-9]{40}$/;
const CARD = /^AG-M[0-9][A-Z]?-[0-9]{2}[a-z]?$/;
const GATES = [
  'sourceInspection',
  'positiveTests',
  'negativeTests',
  'fixtures',
  'artifacts',
  'acceptance',
  'contracts',
  'dependencies',
  'security',
  'licensing',
];

const sensitive = [
  '.github/',
  'src/contracts/',
  'src/core/clock/',
  'src/core/events/',
  'src/core/physics-ports/',
  'plan/decisions/',
  'plan/agents/integration-policy/',
];

function validPath(path) {
  return (
    typeof path === 'string' &&
    path.length > 0 &&
    path.length <= 1024 &&
    !path.includes('\\') &&
    !Array.from(path).some((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || code === 127;
    }) &&
    path.split('/').every((part) => part && part !== '.' && part !== '..')
  );
}

function sensitivePath(path) {
  const lower = path.toLowerCase();
  const name = lower.split('/').at(-1);
  return (
    sensitive.some((prefix) => lower.startsWith(prefix)) ||
    /^(?:licen[cs]e|copying|notice|security|codeowners)(?:\.|$)/.test(name) ||
    /(?:^|\/)\.env(?:\.|$)/.test(lower) ||
    lower === 'vite.config.ts'
  );
}

function scopeContains(scope, path) {
  return (
    scope.files.includes(path) ||
    scope.directories.some((directory) => path.startsWith(directory + '/'))
  );
}

function strings(value) {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function positiveId(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function validConfig(config) {
  const scope = config?.scope;
  return (
    config?.schemaVersion === 1 &&
    config.repository === REPOSITORY &&
    config.baseBranch === 'main' &&
    SHA.test(config.policyBaseSha ?? '') &&
    CARD.test(scope?.card ?? '') &&
    strings(scope?.files) &&
    strings(scope?.directories) &&
    scope.files.every(validPath) &&
    scope.directories.every(validPath) &&
    scope.files.length + scope.directories.length > 0 &&
    strings(scope.requiredOwnerDecisions) &&
    scope.requiredOwnerDecisions.length > 0 &&
    strings(scope.requiredContractVersions) &&
    scope.requiredContractVersions.length > 0 &&
    Array.isArray(config.requiredChecks) &&
    config.requiredChecks.length > 0 &&
    config.requiredChecks.every(
      (check) =>
        typeof check?.name === 'string' &&
        check.name.length > 0 &&
        positiveId(check.appId),
    ) &&
    new Set(config.requiredChecks.map((check) => check.name)).size ===
      config.requiredChecks.length
  );
}

/**
 * Config and evidence must be supplied by a trusted host from the protected
 * base and authenticated APIs, never assembled from PR-authored JSON/comments.
 * This prototype deliberately has no live merge adapter or authority.
 */
export function assessPullRequest(config, evidence) {
  const pr = evidence?.pr;
  const review = evidence?.review;
  const host = evidence?.host;
  const reasons = [];
  const checked = [];
  const paths = [];
  const audit = {
    schemaVersion: 1,
    policyVersion: POLICY_VERSION,
    repository: REPOSITORY,
    card: validConfig(config) ? config.scope.card : null,
    pullRequest: positiveId(pr?.number) ? pr.number : null,
    baseSha: SHA.test(pr?.baseSha ?? '') ? pr.baseSha : null,
    headSha: SHA.test(pr?.headSha ?? '') ? pr.headSha : null,
    reviewerId: positiveId(review?.actorId) ? review.actorId : null,
    mode: evidence?.mode === 'fixture' ? 'fixture' : 'read-only',
    mergeAuthorized: false,
    mergeCommitSha: null,
    checked,
    paths,
    ownerDecisionIds: [],
    contractVersions: [],
    gateResults: {},
    reasons,
  };
  const finish = (decision, nextAction) => ({ ...audit, decision, nextAction });
  const blocked = () =>
    finish(
      'BLOCKED-MISSING-EVIDENCE',
      'Collect verified evidence; do not merge.',
    );
  const escalate = () =>
    finish('ESCALATE-OWNER', 'Request owner decision; do not merge.');
  const changes = () =>
    finish('REQUEST-CHANGES', 'Correct the findings and rerun checks.');

  if (!validConfig(config)) {
    reasons.push('INVALID_TRUSTED_POLICY');
    return blocked();
  }
  if (
    !pr ||
    pr.repository !== config.repository ||
    pr.baseBranch !== config.baseBranch ||
    !positiveId(pr.number) ||
    !positiveId(pr.authorId) ||
    !SHA.test(pr.headSha ?? '') ||
    !SHA.test(pr.baseSha ?? '') ||
    pr.baseSha !== config.policyBaseSha ||
    pr.currentBaseSha !== pr.baseSha ||
    pr.currentHeadSha !== pr.headSha ||
    pr.state !== 'open' ||
    pr.draft !== false ||
    pr.mergeable !== true ||
    pr.headRepository !== config.repository ||
    pr.card !== config.scope.card
  ) {
    reasons.push('PR_IDENTITY_STATE_OR_SHA_UNVERIFIED');
    return blocked();
  }
  if (
    pr.filesComplete !== true ||
    !Array.isArray(pr.files) ||
    !positiveId(pr.changedFiles) ||
    pr.files.length !== pr.changedFiles ||
    pr.files.length > 300 ||
    pr.files.some(
      (file) =>
        !validPath(file?.path) ||
        !['added', 'modified', 'removed', 'renamed', 'copied'].includes(
          file.status,
        ) ||
        ((file.status === 'renamed' || file.status === 'copied') &&
          !validPath(file.previousPath)),
    ) ||
    new Set(pr.files.map((file) => file.path)).size !== pr.files.length
  ) {
    reasons.push('DIFF_INCOMPLETE_OR_INVALID');
    return blocked();
  }
  for (const file of pr.files) {
    paths.push(file.path);
    if (file.previousPath !== undefined) {
      if (!validPath(file.previousPath)) {
        reasons.push('INVALID_PREVIOUS_PATH');
        return blocked();
      }
      paths.push(file.previousPath);
    }
  }

  if (paths.some(sensitivePath)) reasons.push('OWNER_ONLY_PATH');
  if (paths.some((path) => !scopeContains(config.scope, path))) {
    reasons.push('CROSS_CARD_SCOPE');
  }
  if (
    review?.publicApiImpact === 'changed' ||
    review?.architectureImpact === 'changed' ||
    review?.ownershipImpact === 'changed'
  ) {
    reasons.push('SHARED_CONTRACT_OR_ARCHITECTURE_CHANGE');
  }
  if (
    review?.gates?.security === 'fail' ||
    review?.gates?.licensing === 'fail'
  ) {
    reasons.push('SECURITY_OR_LICENSE_CONFLICT');
  }
  if (
    review?.ownerDecisionStatus !== 'verified' ||
    !strings(review?.ownerDecisionIds) ||
    review.ownerDecisionIds.some(
      (id) => !config.scope.requiredOwnerDecisions.includes(id),
    ) ||
    config.scope.requiredOwnerDecisions.some(
      (id) => !review.ownerDecisionIds.includes(id),
    )
  ) {
    reasons.push('OWNER_DECISION_MISSING');
  }
  if (
    positiveId(review?.actorId) &&
    (review.actorId === pr.authorId ||
      (Array.isArray(pr.implementerIds) &&
        pr.implementerIds.includes(review.actorId)))
  ) {
    reasons.push('SELF_REVIEW_CONFLICT');
  }
  if (reasons.length) return escalate();

  if (
    !Array.isArray(pr.implementerIds) ||
    !pr.implementerIds.every(positiveId) ||
    pr.implementersVerified !== true ||
    !positiveId(review?.actorId) ||
    review.headSha !== pr.headSha ||
    review.baseSha !== pr.baseSha ||
    review.independent !== true ||
    review.unresolvedFindings !== false ||
    review.publicApiImpact !== 'unchanged' ||
    review.architectureImpact !== 'unchanged' ||
    review.ownershipImpact !== 'unchanged' ||
    !strings(review.contractVersions) ||
    config.scope.requiredContractVersions.some(
      (version) => !review.contractVersions.includes(version),
    )
  ) {
    reasons.push('INDEPENDENT_REVIEW_OR_CONTRACT_EVIDENCE_MISSING');
    return blocked();
  }

  audit.ownerDecisionIds = [...review.ownerDecisionIds];
  audit.contractVersions = [...config.scope.requiredContractVersions];
  audit.gateResults = Object.fromEntries(
    GATES.map((gate) => [
      gate,
      ['pass', 'fail'].includes(review.gates?.[gate])
        ? review.gates[gate]
        : 'unverified',
    ]),
  );
  if (GATES.some((gate) => review.gates?.[gate] === 'fail')) {
    reasons.push('TECHNICAL_GATE_FAILED');
    return changes();
  }
  if (GATES.some((gate) => review.gates?.[gate] !== 'pass')) {
    reasons.push('TECHNICAL_GATE_UNVERIFIED');
    return blocked();
  }
  if (!Array.isArray(evidence.checks) || evidence.checksComplete !== true) {
    reasons.push('CHECK_LIST_INCOMPLETE');
    return blocked();
  }
  let failed = false;
  let missing = false;
  for (const expected of config.requiredChecks) {
    const matches = evidence.checks.filter(
      (check) => check?.name === expected.name,
    );
    const check = matches[0];
    if (
      matches.length !== 1 ||
      check.appId !== expected.appId ||
      check.headSha !== pr.headSha ||
      !positiveId(check.id) ||
      check.status !== 'completed'
    ) {
      reasons.push('REQUIRED_CHECK_UNVERIFIED:' + expected.name);
      missing = true;
      continue;
    }
    checked.push({
      id: check.id,
      name: expected.name,
      conclusion: check.conclusion === 'success' ? 'success' : 'not-success',
    });
    if (check.conclusion !== 'success') {
      reasons.push('REQUIRED_CHECK_FAILED:' + expected.name);
      failed = true;
    }
  }
  if (failed) return changes();
  if (missing) return blocked();

  if (
    host?.identityVerified !== true ||
    host.actorId !== review.actorId ||
    host.leastPrivilegeVerified !== true ||
    host.branchRulesVerified !== true ||
    host.requiredChecksEnforced !== true ||
    host.independentReviewEnforced !== true ||
    host.staleApprovalDismissalEnforced !== true ||
    host.noBypassVerified !== true ||
    host.ownerApprovedExactPolicy !== POLICY_VERSION ||
    host.reviewPermissionVerified !== true ||
    host.mergePermissionVerified !== true ||
    host.approval?.actorId !== review.actorId ||
    host.approval.headSha !== pr.headSha ||
    host.approval.state !== 'APPROVED' ||
    !positiveId(host.approval.id)
  ) {
    reasons.push('LIVE_ENFORCEMENT_OR_APPROVAL_UNVERIFIED');
    return finish(
      'APPROVE-READY-NOT-MERGED',
      'Owner review/merge remains available; validate the separate host first.',
    );
  }

  if (audit.mode === 'fixture') {
    reasons.push('ALL_SYNTHETIC_GATES_PASSED');
    return finish(
      'CONDITIONAL-MERGE-ELIGIBLE',
      'Fixture only; no real merge is authorized.',
    );
  }
  reasons.push('LIVE_ADAPTER_DISABLED');
  return finish(
    'APPROVE-READY-NOT-MERGED',
    'No live merge adapter is enabled; obtain owner-approved activation.',
  );
}
