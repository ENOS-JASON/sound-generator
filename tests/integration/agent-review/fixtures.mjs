import {
  POLICY_VERSION,
  REPOSITORY,
} from '../../../.github/agent-review/policy.mjs';

export const head = 'a'.repeat(40);
export const base = 'b'.repeat(40);

export function fixture() {
  const config = {
    schemaVersion: 1,
    repository: REPOSITORY,
    baseBranch: 'main',
    policyBaseSha: base,
    scope: {
      card: 'AG-M1-01',
      files: ['tests/physics.test.mjs'],
      directories: ['src/core/physics'],
      requiredOwnerDecisions: ['ADR-001'],
      requiredContractVersions: ['events/v1'],
    },
    requiredChecks: [
      { name: 'Check, build and test Pages preview', appId: 100 },
    ],
  };
  const evidence = {
    mode: 'fixture',
    pr: {
      number: 123,
      repository: REPOSITORY,
      headRepository: REPOSITORY,
      baseBranch: 'main',
      card: 'AG-M1-01',
      baseSha: base,
      currentBaseSha: base,
      headSha: head,
      currentHeadSha: head,
      state: 'open',
      draft: false,
      mergeable: true,
      authorId: 12,
      implementerIds: [12, 13],
      implementersVerified: true,
      filesComplete: true,
      changedFiles: 2,
      files: [
        { path: 'src/core/physics/engine.ts', status: 'modified' },
        { path: 'tests/physics.test.mjs', status: 'added' },
      ],
    },
    review: {
      actorId: 42,
      headSha: head,
      baseSha: base,
      independent: true,
      unresolvedFindings: false,
      ownerDecisionStatus: 'verified',
      publicApiImpact: 'unchanged',
      architectureImpact: 'unchanged',
      ownershipImpact: 'unchanged',
      ownerDecisionIds: ['ADR-001'],
      contractVersions: ['events/v1'],
      gates: {
        sourceInspection: 'pass',
        positiveTests: 'pass',
        negativeTests: 'pass',
        fixtures: 'pass',
        artifacts: 'pass',
        acceptance: 'pass',
        contracts: 'pass',
        dependencies: 'pass',
        security: 'pass',
        licensing: 'pass',
      },
    },
    checksComplete: true,
    checks: [
      {
        id: 101,
        name: config.requiredChecks[0].name,
        appId: 100,
        headSha: head,
        status: 'completed',
        conclusion: 'success',
      },
    ],
    host: {
      actorId: 42,
      identityVerified: true,
      leastPrivilegeVerified: true,
      branchRulesVerified: true,
      requiredChecksEnforced: true,
      independentReviewEnforced: true,
      staleApprovalDismissalEnforced: true,
      noBypassVerified: true,
      ownerApprovedExactPolicy: POLICY_VERSION,
      reviewPermissionVerified: true,
      mergePermissionVerified: true,
      approval: { actorId: 42, headSha: head, state: 'APPROVED', id: 102 },
    },
  };
  return { config, evidence };
}
