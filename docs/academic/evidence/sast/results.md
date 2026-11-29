# Scanner results

The Phase 8 commit `38015a6ad6384c01a50c63daa530eac28e63f37d` passed Semgrep 1.164.0 with `p/javascript` and `p/owasp-top-ten` against application code and Gitleaks 8.30.0 on full history in redacted mode. The archived theme was excluded from Semgrep. See the [recorded run](https://github.com/sumitbolla7/TrustNest/actions/runs/46274442932). ESLint checks style and correctness separately. CodeQL is not configured.

Dependency analysis uses `npm audit --omit=dev --audit-level=moderate` and `npm audit --audit-level=moderate`. The first passed and the second failed in Phase 8 on three moderate development advisories. See the [register](../../vulnerability-register.md). The same workflow executes on subsequent pushes. Check runs by commit SHA in [GitHub Actions](https://github.com/sumitbolla7/TrustNest/actions).

The local targeted history scanner reports only matching filenames. OWASP ZAP was not run because no ZAP executable or Docker runtime was found. No ZAP alert classifications are available. The loopback HTTP regression suite provides separate dynamic functional evidence.

Phase 9 reran both npm audit commands on Nov. 29, 2026. The production-only command exited successfully with zero advisories. The full command exited with status 1 and reported the same three moderate development advisories. Review current CI by the release commit SHA.
