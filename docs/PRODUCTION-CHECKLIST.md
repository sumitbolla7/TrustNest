# Production checklist

- [x] Confirm the TrustNest remote and review the Phase 7 results.
- [x] Preserve photo credits, licence and fictional seed data.
- [x] Keep Git-triggered deployment disabled and add academic-demo registration controls.
- [ ] Link the existing GitHub repository to a Vercel Hobby project. Confirm name availability in Vercel and enable Standard Protection before deploying a preview.
- [ ] Configure scoped Atlas access, seed the isolated database and provision fictional accounts.
- [ ] Configure Cloudinary and complete upload, replacement and deletion tests in the protected preview.
- [ ] Test HTTPS cookies, role redirects, sign-out, private caching, runtime logs and persistence from the preview. Record preview URL and Git SHA privately.
- [ ] Confirm CI, dependency review and anonymous traffic controls. Record the gate decision in [production validation](security/production-validation.md).
- [ ] Obtain explicit public deployment approval.
- [ ] Assign the production domain, validate in a signed-out browser and record the production smoke results.
