# Academic evidence index

- [Website captures](website/) use the local production build and synthetic accounts. Browser automation masks login and registration inputs.
- [Functional testing table](../functional-testing.md) identifies suites and outcomes.
- [Scanner results](sast/results.md) links to redacted GitHub Actions.
- [Architecture](../architecture.md) and [requirements matrix](../requirements-traceability.md) link the source and controls.
- [Commit history](https://github.com/sumitbolla7/TrustNest/commits/main/) and [GitHub Actions](https://github.com/sumitbolla7/TrustNest/actions) provide timestamped external evidence.
- [Deployment gate](../../security/production-validation.md) records the hosted blockers. There is no public screenshot.

## Additional screenshot capture

Use the isolated local demo and operating-system screenshot tool. Capture the administrator verification and reports tabs once synthetic requests exist. Capture the tenant viewing-request form and the resulting landlord status. In MongoDB Compass, select the dedicated synthetic database and crop to collection names without showing the connection editor or documents. Capture only key lines in `utils/authOptions.js`, `utils/getSessionUser.js` and `utils/requestBody.mjs`. For GitHub evidence, capture the repository heading, the relevant commit and the Actions job summaries linked above. For hosted evidence, capture the protected preview build summary and the public homepage only after approval. Crop identifiers and exclude cookies, provider dashboards, passwords, tokens and connection strings.
