# Phase 8 — Production preparation

TrustNest is a National College of Ireland Secure Web Development academic project.

GitHub main was checked against the remote before editing. Phase records and prior CI evidence are linked from the README. Phases 2 and 4 have no independent evidence record in this repository.

The global academic notice identifies the demonstration and directs visitors to use fictional details. Hosted academic mode closes tenant and landlord self-registration at the endpoint and disables Google sign-in. Local registration remains available. Credential reset and resend forms describe unavailable email when Resend configuration is missing. Landlord submissions still go through moderation.

The Phase 7 photo library and its [credits](../IMAGE_CREDITS.md) stay in the repository alongside the 45 guarded fictional fixtures. The application uses database-backed workflows when connected. The provider-free catalogue is available for local smoke testing.

## Local results

- Node.js 24 installation, lint, 20 unit tests, the optimized build, academic-mode HTTP smoke checks and both connected MongoDB suites passed. Reseeding matched 45 existing fixtures and inserted zero.
- Edge and Playwright passed homepage, navigation, filters and gallery checks at 360, 390, 768, 1024, 1440 and 1920 px. The connected role flows passed for registration, listing approval, saving, conversations, notifications and reporting.
- A single warm loopback request measured approximately 47 ms to first byte for the homepage and 14 ms for the Dublin catalogue response. These are local observations. Hosted browser performance checks are pending.
- The targeted scan covered all 15 pre-change Git revisions. The production audit found zero advisories. The full audit still reports moderate advisories in development dependencies `glob`, `minimatch` and `sucrase`.

Vercel, Atlas and Cloudinary are awaiting authorised account configuration. No URL has been assigned. HTTPS cookies, hosted database and media persistence, real email delivery, hosted performance and public smoke testing remain pending.

See the [deployment instructions](DEPLOYMENT.md), [production checklist](PRODUCTION-CHECKLIST.md) and [security gate](security/production-validation.md).
