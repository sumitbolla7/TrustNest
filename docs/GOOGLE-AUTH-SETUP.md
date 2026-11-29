# Configure Google sign-in

TrustNest uses NextAuth v4 and the handler under `app/api/auth/[...nextauth]`. The provider is enabled only when both Google credentials and the database and NextAuth settings are present. The public Vercel project currently lacks those settings.

1. Create or select a Google Cloud project. Open Google Auth Platform and complete Branding with the app name, support email, developer contact and actual homepage and privacy links.
2. In Audience, choose External for consumer Google accounts and add the permitted test users while the app is in Testing. In Data Access use the OpenID Connect identity scopes `openid`, `email` and `profile`. Complete any consent publishing and domain verification requirements shown for your audience.
3. In Clients, select Create client and choose Web application. Add exact authorised origins and redirect URIs for each approved environment.

| Environment | Origin | Callback |
| --- | --- | --- |
| Standard local | `http://localhost:3000` | `http://localhost:3000/api/auth/callback/google` |
| Production | `https://trustnest-theta.vercel.app` | `https://trustnest-theta.vercel.app/api/auth/callback/google` |

4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the environment's secret settings. Configure `MONGODB_URI`, `NEXTAUTH_SECRET` and canonical `NEXTAUTH_URL`. Keep academic-demo mode off for an environment used for intentional OAuth testing. The dedicated credential-only local launcher disables external providers.
5. Restart or redeploy, then use Continue with Google to confirm the real consent flow. New Google identities start as tenants. Existing password accounts keep their original sign-in method. Google subject identifiers bind returning accounts and email matching alone cannot link identities.

Email reset and email verification require a separate configured sender. See [authentication handover](AUTHENTICATION.md), [NextAuth v4 Google provider](https://next-auth.js.org/providers/google) and [Google OAuth credentials](https://developers.google.com/workspace/guides/create-credentials).
