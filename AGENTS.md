# Project working agreements

- Work tracking: before material planning or implementation, search repository GitHub Issues and the private Software Portfolio Project (see private Drive Project Index). Reuse the existing issue; create an independently verifiable issue for approved untracked work (see Agent skills for decomposition). Record owner, next action, blockers/dependencies and acceptance criteria in the issue; keep stable initiative IDs. Native GitHub issue Status and native issue Priority (P0–P3) are authoritative and synchronize with Projects; Rank is project-local. Leave Draft unprioritized; Backlog may be unprioritized; Todo, In Progress and In review require Priority. Never write deprecated Project Priority or derive it from legacy text. Link PRs, test and deployment evidence; leave open until acceptance, including manual gates; avoid automatic PR closing keywords when acceptance is pending. Update the issue at decision, implementation, deployment, acceptance and handoff. Keep private evidence, strategies and personal information in Drive; only sanitized references/status in public issues. Calendar is for actual owner time reservations, linked to the issue, never a second tracker. Report any unavailable or unverified issue/Project updates at handoff.

## Pull request handling

- Apply the portfolio Pull Request Handling Standard (private Google Drive Projects > Project Index). Perform standards/correctness and spec/intent reviews; see Agent skills for preferred methods and fallbacks. Applies to all authors and bots. Classify actual risk, review the complete diff and relevant contracts, and remediate findings. Passing CI alone is not sufficient.
- For major dependencies, auth/security, runtime, infrastructure or other high-risk changes, verify upstream breaking changes, advisories, actual engine/peer/runtime compatibility, dependency graph and lifecycle/package changes, and targeted integration/regression evidence. Critical or irreversible changes require specific approval and recovery plan. Do not merge unresolved material findings or missing material verification.
- Merge authority: a request to handle a PR covers merging Low and Moderate risk once every gate passes; a review-only request covers neither changes nor merging. For High risk, put the classification and reasons at the top of the PR description, finish the review and gates, then stop for the owner's decision on that PR. Critical risk needs specific approval. Merge approval includes the automatic production deployment it triggers. Manual promotion needs separate authorization.
- For authorized merges, recheck exact head/base, current CI and reviews/mergeability; use a head-SHA guard. Verify applicable deployment and smoke evidence; distinguish merged, deployed and accepted. Report risk, decision, findings, verification and outstanding actions. Follow repo-specific release/roadmap rules and never expose private links or evidence in public commits.

## Agent skills

Use centrally installed Matt Pocock skills when available and permitted. Otherwise, perform the equivalent workflow under the applicable portfolio standard.

- Issue tracking and decomposition: use `to-tickets` when available. Otherwise, create independently verifiable GitHub issues with acceptance criteria. See `docs/agents/issue-tracker.md`.
- Triage: see `docs/agents/triage-labels.md`.
- Domain modeling: see `docs/agents/domain.md`.
- PR review and descriptions: use `code-review` and `pr` when available; otherwise follow the Pull Request Handling Standard and repository PR template.

Respect user-only invocation restrictions. Preserve all approval, security, testing and release gates.
