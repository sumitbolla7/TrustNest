# External rental import guide

1. Obtain written authorization to republish the selected details. Keep evidence in an access-controlled location and reference it in the record.
2. Open the exact individual advertisement on the provider’s site. Verify title, county, town, property type, currency, rent, advertised frequency and availability. Record the date checked and any definite expiry.
3. Prepare one JSON object per listing. Required keys are `source` (`daft` or `rent`), `sourceId` (numeric text), `url`, `title`, `county`, `town`, `type`, `rent` (numeric euro amount), `frequency` (`week` or `month`), `checkedOn` and `permission` (private reference). Supply `expiresOn` when known. Dates use YYYY-MM-DD. Supported types are in [rental configuration](../utils/ireland.mjs).
4. Run `npm run data:validate -- path/to/references.json`. The command accepts one object or an array of up to 500 records and reports invalid rows by position without writing to MongoDB.
5. Sign in as an administrator and open `/dashboard/admin/external-rentals`. Paste one object and stage it. Review its original link and explicitly confirm publication. An already staged source ID is kept as-is.
6. Confirm the published reference appears under the expected category and filters. Archive listings that were withdrawn, changed or lost permission. References age out automatically after 14 days or their expiry, whichever comes first. The current workflow has no in-place refresh or bulk publisher.

The link checker checks provider directories. Individual adverts require administrator review on the provider website.
