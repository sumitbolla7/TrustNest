# TrustNest deployment guide

TrustNest is prepared for a manually initiated, access-controlled Vercel preview. Keep automatic Git deployment off in `vercel.json`. Public release requires the [production security gate](security/production-validation.md) and explicit maintainer approval. The academic preview can use Vercel Hobby, a dedicated Atlas Free cluster and Cloudinary Free. Check free-tier eligibility and quotas in each dashboard before provisioning. No provider resources were provisioned during local preparation.

## 1. Prepare the reviewed commit

Use Node.js 24 and run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run test:smoke`. See [Phase 6 verification](PHASE-6.md) for the connected and browser suites. Run `npm run scan:secrets` after staging any configuration changes. Confirm the checkout matches the reviewed commit in GitHub.

## 2. Configure MongoDB Atlas

1. Create a separate project and database for the synthetic preview. Use a database name such as `trustnest_demo_preview`. Keep local, preview and production credentials separate.
2. Create a database user with read/write access only to the preview database. Use Atlas TLS connection settings and a long random password. Store the application URI as `MONGODB_URI` in Vercel Preview variables.
3. Apply your approved Atlas network access policy. Vercel Hobby can use dynamic outbound addresses. If the existing access policy cannot admit them, the provider-free sample preview can run while an approved network path is arranged. A broad allowlist and elevated default database credentials require separate review.
4. Seed only the dedicated demo database. Set the guarded seed variables described in [README](../README.md), then run `npm run seed:demo -- --confirm-demo`. Use `npm run seed:account -- tenant --confirm-demo` and repeat for `landlord` with unique fictional addresses and generated passwords supplied through local environment variables. Create an administrator separately with `npm run seed:account -- admin --confirm-demo`, then clear the bootstrap variables and share credentials privately. The seeder updates its fixture IDs and leaves unrelated records alone. Run it manually to restore the 45 fixtures.

[MongoDB Atlas and Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/) · [Atlas authorisation guidance](https://www.mongodb.com/docs/atlas/architecture/current/auth/authorization/)

## 3. Create the protected Vercel project

1. Use the maintainer's account to run `npx vercel login` and `npx vercel project add`. Link the existing workspace with `npx vercel link`. Select Next.js, Node.js 24 and the repository root.
2. Configure **Vercel Authentication** with **Standard Protection** before issuing a preview. Connect only `sumitbolla7/TrustNest` if enabling the Git integration. Keep automatic deployments disabled and use a reviewed commit.
3. Set Preview variables in the dashboard. Keep secrets out of Git and terminal command history.

| Configuration | Preview variables |
| --- | --- |
| Required for connected operation | `MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` |
| Academic access control | `TRUSTNEST_ACADEMIC_DEMO=true` closes public signup and Google OAuth. |
| Canonical origin and share links | `NEXT_PUBLIC_DOMAIN` |
| Managed photographs | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Credential email | Optional `RESEND_API_KEY` and `TRUSTNEST_EMAIL_FROM`. Set `TRUSTNEST_REQUIRE_VERIFIED_EMAIL=true` only when account email is configured and verified. |
| Optional Google OAuth outside academic mode | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Optional maps | `NEXT_PUBLIC_MAPBOX_TOKEN`, `NEXT_PUBLIC_GOOGLE_GEOCODING_API_KEY` |

Run `npx vercel deploy` after protection and account approvals. Vercel prints the generated HTTPS `vercel.app` URL. Open it from a separate signed-out browser and confirm that Vercel Authentication blocks unauthorised access. Use an already protected stable preview URL for `NEXTAUTH_URL` and `NEXT_PUBLIC_DOMAIN`. Update Preview variables and redeploy if the initial URL differs. If enabling Google, register that exact HTTPS origin plus `/api/auth/callback/google` with Google before testing sign-in. Avoid promoting the preview because Hobby Standard Protection leaves the production domain public.

[Vercel CLI deployment](https://vercel.com/docs/cli/deploy) · [Vercel deployment environments](https://vercel.com/docs/deployments/environments) · [Vercel deployment protection](https://vercel.com/docs/deployment-protection)

Use Node.js 24 on Vercel. For optional email, verify a sender domain you already control and check the Resend dashboard quota. Account email stays disabled until its variables are configured. [Vercel Node.js runtime versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Resend pricing](https://resend.com/pricing)

## 4. Validate and operate the preview

Check the sitemap and robots output, verify private pages return no-index directives, and test authentication and role separation independently of crawler controls. Verify database connectivity, configured email, managed-photo persistence and hosted cookies with fictional accounts. Review Vercel build and runtime logs, Atlas connection alerts, Cloudinary usage and GitHub Actions. Record the exact commit and preview URL.

## 5. Release and recover

After approval, confirm the domain in Vercel and set separate Production variables before deploying. Set the canonical HTTPS origin for authentication and public share links. Use a staged production deployment with `vercel --prod --skip-domain` where supported and confirm its protection before broader access. Promote the reviewed deployment explicitly. Run the checklist against the production domain and record results.

Update environment variables in their Vercel environment and redeploy the reviewed commit. Rotate Atlas and Cloudinary credentials by provisioning replacements, updating Vercel and validating the new deployment, then revoking the old credentials. Rotating the NextAuth secret invalidates active sessions. Use the last verified eligible deployment for Instant Rollback or redeploy its reviewed commit. To take the demo offline, remove public domain assignments where supported and verify all associated deployment URLs are protected or removed. Detach public traffic before restoring data.

The hosting target is €0. Use Vercel Hobby for eligible non-commercial use, Atlas Free within connection limits and Cloudinary Free within its 25 monthly credits. If Atlas network policy and Vercel egress are incompatible at €0, keep the preview closed and agree on a supported network path before exposing the database. Check [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Atlas Free limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) and [Cloudinary pricing](https://cloudinary.com/pricing).

Local credentials, test databases, logs and inherited reference media are excluded from the CLI upload by `.vercelignore`. Current setup and rollback rationale are recorded in [hosting.md](hosting.md).
