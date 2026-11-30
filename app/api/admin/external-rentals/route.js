import { getSessionUser } from '@/utils/getSessionUser';
import { readJsonObject } from '@/utils/requestBody.mjs';
import { sameOrigin } from '@/utils/security.mjs';
import { externalRental, externalFreshness } from '@/utils/externalRental.mjs';
import { privateJson, problem, validId } from '@/utils/workspace';
import { writeLimit } from '@/utils/writeLimit';
import ExternalRental from '@/models/ExternalRental';
import { AdminAudit } from '@/models/Marketplace';

export async function POST(request) {
  if (!sameOrigin(request, process.env.NEXTAUTH_URL)) return problem('Forbidden origin', 403);
  const session = await getSessionUser();
  if (session?.user.role !== 'admin') return problem('Administrator access required.', session ? 403 : 401);
  const input = await readJsonObject(request, 12000, ['action', 'record', 'id', 'confirmed']);
  if (input.status) return problem('Invalid request body.', input.status);
  const { action, record, id, confirmed } = input.data;
  try {
    const limited = await writeLimit(session.userId, 'external-rental-admin', 20);
    if (limited) return limited;
    if (action === 'stage') {
      if (typeof record !== 'string') return problem('Supply one JSON record.');
      let payload;
      try { payload = externalRental(JSON.parse(record)); } catch {}
      if (!payload) return problem('Check the exact source URL, date, permission reference and listing details.');
      await ExternalRental.init();
      const { source, sourceId } = payload;
      const result = await ExternalRental.updateOne({ source, sourceId }, { $setOnInsert: { ...payload, status: 'pending' } }, { upsert: true, runValidators: true });
      if (result.upsertedCount) await AdminAudit.create({ administrator: session.userId, target: result.upsertedId, action: 'external-rental', status: 'pending', outcome: 'applied' });
      return privateJson({ message: result.upsertedCount ? 'Record staged for review.' : 'Source listing already exists.' }, result.upsertedCount ? 201 : 200);
    }
    if (!['publish', 'archive'].includes(action) || !validId(id) || confirmed !== true) return problem('Confirm the requested review action.');
    const publish = action === 'publish';
    const row = await ExternalRental.findOneAndUpdate(
      { _id: id, status: { $in: publish ? ['pending'] : ['pending', 'active'] }, ...(publish ? externalFreshness() : {}) },
      { $set: { status: publish ? 'active' : 'archived' } },
    );
    if (!row) return problem('Record is unavailable, stale or already reviewed.', 409);
    await AdminAudit.create({ administrator: session.userId, target: id, action: 'external-rental', status: publish ? 'active' : 'archived', outcome: 'applied' });
    return privateJson({ message: publish ? 'Listing published.' : 'Listing archived.' });
  } catch (error) {
    if (error.code === 11000) return privateJson({ message: 'Source listing already exists.' });
    return problem('Import actions are temporarily unavailable.', 503);
  }
}
