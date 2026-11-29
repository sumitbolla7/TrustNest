# Authentication handover

TrustNest uses NextAuth v4. The live [sign-in](https://trustnest-theta.vercel.app/account), [customer dashboard](https://trustnest-theta.vercel.app/dashboard), [owner centre](https://trustnest-theta.vercel.app/owner) and [administrator dashboard](https://trustnest-theta.vercel.app/dashboard/admin) require a configured database and authentication. Vercel currently has a secret named `TRUSTNEST_MONGODB_URI`. Configure `MONGODB_URI` for the verified dedicated database, `NEXTAUTH_URL=https://trustnest-theta.vercel.app` and a unique random `NEXTAUTH_SECRET`. Use separate configuration for protected previews.

| Actor | Supported permissions |
| --- | --- |
| Guest | Browse the native catalogue and outbound providers |
| Tenant | Save searches, apply, enquire, request viewings, report listings and request owner access |
| Landlord | Manage own properties and review applications and viewings scoped to owned records |
| Service applicant | Submit service records from a tenant or landlord account. A separate provider role is pending. |
| Moderator | A separate role is pending. Administrators currently run moderation. |
| Administrator | Moderate accounts, properties, verification, reports and services. Review audit events. |

## Local accounts

After building, run `node scripts/start-local-market-demo.mjs` with the same loopback variables. It defaults to port 3011. Set `TRUSTNEST_DEMO_PORT=3000` to use [http://localhost:3000/account](http://localhost:3000/account).

Run `node scripts/provision-local-accounts.mjs --confirm-local` with a loopback URI in `TRUSTNEST_DEMO_MONGODB_URI` and a dedicated `TRUSTNEST_DEMO_DATABASE`. Passwords are generated locally and kept in an ignored handover file. Restrict that file to your account using filesystem permissions. The script refuses to replace existing records. The provisioned user IDs are tenant@trustnest.test, owner@trustnest.test, provider@trustnest.test and admin@trustnest.test. The provider account exercises the service submission flow as a tenant. Production administrators require separate authorized provisioning on the verified dedicated database. Keep these four test identities on loopback.

## Google Cloud Console

1. Configure Google Auth Platform branding, support email, developer contact, homepage and privacy URLs. Choose External audience for consumer accounts and add permitted test users while in Testing.
2. Create an OAuth client of type Web application. Add the exact origins `http://localhost:3000` and `https://trustnest-theta.vercel.app` where permitted by Google's domain authorization rules.
3. Add the exact callbacks `http://localhost:3000/api/auth/callback/google` and `https://trustnest-theta.vercel.app/api/auth/callback/google`. A protected preview needs its own exact callback.
4. Store `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the environment's secret settings. Configure the database and NextAuth variables. Leave `TRUSTNEST_ACADEMIC_DEMO` off where Google is intentionally enabled. Verify the actual callback with a permitted account.

Google sign-in binds the account to Google's stable subject. Existing credential accounts stay separate. Google accounts created by earlier builds without a stored subject need operator-reviewed migration. Google OAuth is unavailable in the inspected project. Password reset and verification require `RESEND_API_KEY` and a verified `TRUSTNEST_EMAIL_FROM`. Public password registration stays closed until email is configured and `TRUSTNEST_REQUIRE_VERIFIED_EMAIL=true`. [Google OAuth setup](https://developers.google.com/identity/protocols/oauth2/web-server)
