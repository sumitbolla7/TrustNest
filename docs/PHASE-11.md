# Phase 11 implementation

- Public catalogue and direct property reads require explicitly approved, active, non-demo records. Without MongoDB the catalogue shows no native inventory and links to external discovery. Local sample rentals remain labelled.
- Added accommodation, employment and trades source destinations, a dated RTB rent snapshot and a browser-only risk checklist. Provider links use fixed HTTPS destinations. Individual external listings and bookings require source authorization and an exact original URL.
- Native applications store a short statement and a participant-scoped status. Owners can review and decline. Applicants can withdraw. No money or identity documents are collected.
- Kept the credited Irish photos and the representative Dublin hero. Owner-uploaded photos display when available. Missing photos display a labelled illustration.
- Account screens describe unavailable sign-in. Public registration requires configured verification email. Google requires configured credentials and a matching stored provider subject.

See [market research](MARKET-RESEARCH.md), [authentication and role matrix](AUTHENTICATION.md), [admin guide](../ADMIN-GUIDE.md) and [owner guide](../OWNER-GUIDE.md).

The supplied brief ends partway through the scam checker section. TrustNest links to the verified Threshold homepage. The full listing wizard, property-specific verification, dedicated provider and moderator roles, provider dashboards, expanded administrator modules and provider-backed live authentication and uploads remain outstanding.

## Verification

The production build, local HTTP smoke tests, two connected suites and all four local logins passed. Edge passed at six widths and verified the rental risk result, six provider links and the RTB snapshot. An isolated public-mode regression covered exclusion of bundled and stored fixtures, legacy listings and pending records.

Semgrep initially flagged literal HTTP calls in the loopback-only regression script. The script now uses a validated local test port and retains a fixed loopback host. The identical Semgrep rule packs passed locally without exclusions for the test. The existing full dependency audit still reports moderate development-tool advisories.

The application build from commit `4e82b43` reached Ready on the [protected Vercel preview](https://trustnest-r5q4rsqka-sumit-bolla-s-projects.vercel.app). A signed-out request redirected to Vercel authentication. The production alias still points to the prior release.
