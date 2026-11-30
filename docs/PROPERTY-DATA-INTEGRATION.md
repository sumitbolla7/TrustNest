# Property data integration

Native listings use MongoDB’s `properties` collection and the existing owner and moderation workflow. External references use `externalrentals`, keyed by provider and source ID. Provider discovery cards are fixed directory links and do not enter either collection.

An administrator stages an individual reference and separately confirms publication after checking the exact advert and permission. Public pages query only active references checked within the last 14 days with no elapsed expiry. Repeated staging preserves the existing record. Archived and stale records do not appear in results. Public pages include the source, original euro rent and payment period, and exact advert link. Monthly filtering uses 52/12 for weekly rent. The native API and its counts remain native. External results show up to 12 references per view and exclude searches requiring unsupported fields.

The route requires an administrator session, a same-origin request and rate limits. It records administrative actions in the audit log. Validation bounds JSON fields, fixes supported hosts and paths, matches the URL’s advert ID, and rejects redirects encoded in query parameters. The application does not fetch submitted URLs. Permission references are private. External photos, booking, automated refresh, descriptions, deposits, BER, room specifications, furnishing and amenities are outside the current import format.

## Production setup

Vercel production had a secret named `TRUSTNEST_MONGODB_URI`, while the catalogue checks `MONGODB_URI`. The deployed property API returned an empty list. The database addressed by the existing secret and its collection counts remain unverified.

In the TrustNest Vercel project, confirm the dedicated Atlas database name and use a least-privilege application user. Add the verified URI, including the dedicated database name, as encrypted **Production** variable `MONGODB_URI`. Set `NEXTAUTH_URL` to the canonical production origin and provision a unique `NEXTAUTH_SECRET`. Configure Cloudinary and Resend if owner image upload and verification are enabled. See [deployment instructions](DEPLOYMENT.md).

Before release, verify the collection names, totals and approved counts against that dedicated database. After approved deployment, compare results with the live API, the homepage and the rental catalogue. Populate production through real owner submissions or approved external references.
