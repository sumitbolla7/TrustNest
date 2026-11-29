# Production validation

**Release gate pending.** The repository and loopback tests provide pre-deployment evidence. Hosted validation and explicit release approval are both required.

| Control | Evidence and remaining verification |
| --- | --- |
| Credentials, roles and ownership | Connected suites exercise the three roles, private records and moderation. Recheck with separate fictional accounts over HTTPS. |
| Session management | NextAuth uses JWT sessions with a one-day maximum age and checks the database session version. Verify Secure, HttpOnly and SameSite on HTTPS, then exercise logout and revocation. |
| Validation and injection prevention | Unit and HTTP tests exercise scalar allowlists, malformed input, bounded bodies, escaped search and same-origin writes. Inspect error responses and ensure private user data has no shared-cache policy. |
| Write throttling and public abuse | MongoDB-backed write limits cover selected actions. Close self-registration and verify available Vercel WAF or challenge options before promotion. |
| Uploads | JPEG/PNG validation, decoded content and re-encoding are implemented. Verify live Cloudinary persistence and authorised deletion with a disposable test listing. |
| Secret protection | Run the targeted indexed and history scanner and inspect redacted Gitleaks results in GitHub. Inspect Vercel deployment logs for accidental sensitive output. |
| SAST and dependencies | Review CI Semgrep results and both dependency audits from the release candidate. Track remaining development-tool advisories. |

Confirm preview protection in a signed-out window before testing. Use only fictional test data. Record the SHA, HTTPS origin, date, account roles, observed HTTP behaviour and provider evidence. Avoid aggressive testing against the hosted infrastructure.
