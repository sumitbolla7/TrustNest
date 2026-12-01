import { readJsonObject } from '@/utils/requestBody.mjs';
import { adminFilters } from '@/utils/adminFilters.mjs';
import connectDB from '@/config/database';
import User from '@/models/User';
import Property from '@/models/Property';
import { Verification, ScamReport, AdminAudit, LocalService } from '@/models/Marketplace';
import { getSessionUser } from '@/utils/getSessionUser';
import { literalSearch, sameOrigin } from '@/utils/security.mjs';
import { cleanText, notify, privateJson, problem, validId } from '@/utils/workspace';
import { writeLimit } from '@/utils/writeLimit';
import { publicMarket } from '@/config/marketMode.mjs';

export async function GET(request) {
  const session = await getSessionUser();
  if (session?.user.role !== 'admin') return problem('Administrator access required.', session ? 403 : 401);
  const filters = adminFilters(request.nextUrl.searchParams);
  if (!filters) return problem('Invalid administration filters.');
  const { section, status, search, page, size } = filters;
  try {
    await connectDB();
    const term = search ? literalSearch(search) : null;
    const match = keys => term ? { $or: keys.map(key => ({ [key]: term })) } : {};
    const userStatus = status === 'deleted' ? { deleted: true } : status ? { deleted: { $ne: true }, suspended: status === 'active' ? { $ne: true } : true } : {};
    const specs = {
      users: [User, { ...match(['email', 'username']), ...(section === 'users' ? userStatus : {}) }, 'email username role suspended deleted'],
      properties: [Property, { is_demo: { $ne: true }, ...(section === 'properties' ? { ...match(['name', 'location.city', 'location.county']), ...(status ? { status: status === 'active' ? { $in: ['active', null] } : status } : {}) } : {}) }, 'name type status location.county location.city rates.monthly'],
      verifications: [Verification, section === 'verifications' ? { ...match(['name']), ...(status ? { status } : {}) } : {}],
      reports: [ScamReport, section === 'reports' ? { ...match(['reason', 'description']), ...(status ? { status } : {}) } : {}],
      services: [LocalService, section === 'services' ? { ...match(['name', 'county', 'category']), ...(status ? { status } : {}) } : {}],
      audit: [AdminAudit, section === 'audit' ? { ...match(['action', 'status']), ...(status ? { outcome: status } : {}) } : {}],
    };
    const rows = Object.entries(specs).filter(([key]) => section === 'all' || key === section);
    const [results, totalRows, registered, tenants, landlords, total, active, pending, awaitingVerification, openReports, counties] = await Promise.all([
      Promise.all(rows.map(async ([key, [model, query, fields]]) => {
        const sortField = key === 'audit' || key === 'users' ? 'createdAt' : 'updatedAt';
        const list = model.find(query).sort({ [sortField]: -1, _id: -1 }).skip((page - 1) * size).limit(size).lean().maxTimeMS(3000);
        return [key, await (fields ? list.select(fields) : list)];
      })),
      section === 'all' ? 0 : specs[section][0].countDocuments(specs[section][1]).maxTimeMS(3000),
      User.countDocuments({ deleted: { $ne: true } }), User.countDocuments({ role: { $in: ['tenant', null] }, deleted: { $ne: true } }),
      User.countDocuments({ role: 'landlord', deleted: { $ne: true } }),
      Property.countDocuments({ is_demo: { $ne: true } }),
      Property.countDocuments({ is_demo: { $ne: true }, status: { $in: ['active', null] } }),
      Property.countDocuments({ status: 'pending' }),
      Verification.countDocuments({ status: 'pending' }), ScamReport.countDocuments({ status: { $in: ['open', 'in-review'] } }),
      Property.aggregate([
        { $match: { is_demo: { $ne: true }, 'location.county': { $type: 'string', $ne: '' } } },
        { $group: { _id: '$location.county', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 26 },
      ]).option({ maxTimeMS: 3000 }),
    ]);
    return privateJson({ ...Object.fromEntries(results), totalRows, page, size, counties, counts: { registered, tenants, landlords, total, active, pending, awaitingVerification, openReports } });
  } catch {
    return problem('Administration is temporarily unavailable.', 503);
  }
}

export async function POST(request) {
  if (!sameOrigin(request, process.env.NEXTAUTH_URL)) return problem('Forbidden origin', 403);
  const session = await getSessionUser();
  if (session?.user.role !== 'admin') return problem('Administrator access required.', session ? 403 : 401);
  const input = await readJsonObject(request, 4096, ['action','id','status','note','confirmPublic','confirmRevoke']);
  if (input.status) return problem('Invalid request body.', input.status);
  const body = input.data;
  if (!validId(body?.id)) return problem('Invalid resource.');
  const { action, id, status } = body;
  const actions = { account: ['suspended', 'active'], sessions: ['revoked'], listing: ['active', 'rejected', 'removed'], verification: ['approved', 'needs-info', 'rejected', 'suspended'], report: ['in-review', 'resolved', 'dismissed'], service: ['approved', 'rejected'] };
  if (typeof action !== 'string' || typeof status !== 'string' || !Object.hasOwn(actions, action) || !actions[action].includes(status)) return problem('Invalid moderation action.');
  const note = body.note === undefined ? '' : cleanText(body.note, 400);
  if (note === null || (status === 'needs-info' && !note)) return problem('Provide a review note of up to 400 characters.');
  if (action === 'sessions' && (!note || body.confirmRevoke !== true)) return problem('Confirm session revocation and provide a reason.');
  const publish = publicMarket() && ((action === 'listing' && status === 'active') || (action === 'service' && status === 'approved'));
  if (publish && body.confirmPublic !== true) return problem('Confirm that the reviewed record is genuine and authorized for public display.');
  try {
    const limited = await writeLimit(session.userId, 'moderate', 30);
    if (limited) return limited;
    const audit = await AdminAudit.create({ administrator: session.userId, target: id, action, status, outcome: 'attempted', ...(note ? { note } : {}) });
    let result;
    let recipient;
    if (action === 'account' && ['suspended', 'active'].includes(status)) {
      result = await User.findOneAndUpdate({ _id: id, role: { $ne: 'admin' }, deleted: { $ne: true }, suspended: status === 'suspended' ? { $ne: true } : true }, { $set: { suspended: status === 'suspended' }, $inc: { sessionVersion: 1 } });
    } else if (action === 'sessions') {
      result = await User.findOneAndUpdate({ _id: id, role: { $ne: 'admin' }, deleted: { $ne: true }, suspended: { $ne: true } }, { $inc: { sessionVersion: 1 } });
    } else if (action === 'listing' && ['active', 'rejected', 'removed'].includes(status)) {
      result = await Property.findOneAndUpdate({ _id: id, is_demo: { $ne: true }, status: status === 'removed' ? { $ne: 'removed' } : 'pending' }, { $set: { status, marketApproved: publish } });
      recipient = result?.owner;
    } else if (action === 'verification') {
      result = await Verification.findOneAndUpdate({ _id: id, status: status === 'suspended' ? 'approved' : 'pending' }, { $set: { status, reviewNote: note, reviewedAt: new Date() } });
      if (result) {
        await User.updateOne({ _id: result.landlord, role: { $in: ['tenant', 'landlord', null] }, deleted: { $ne: true } }, {
          $set: { landlordVerification: status, ...(status === 'approved' ? { role: 'landlord' } : {}) },
        });
        recipient = result.landlord;
      }
    } else if (action === 'service') {
      result = await LocalService.findOneAndUpdate({ _id: id, status: { $in: status === 'rejected' ? ['pending', 'approved'] : ['pending'] } }, { $set: { status, marketApproved: publish } });
      recipient = result?.owner;
    } else if (action === 'report' && ['in-review', 'resolved', 'dismissed'].includes(status)) {
      result = await ScamReport.findOneAndUpdate({ _id: id, status: { $in: status === 'in-review' ? ['open'] : ['open', 'in-review'] } }, { $set: { status } });
      recipient = result?.reporter;
    } else return problem('Invalid moderation action.');
    await AdminAudit.updateOne({ _id: audit._id }, { $set: { outcome: result ? 'applied' : 'unavailable' } });
    if (!result) return problem('This change is unavailable.', 404);
    if (recipient) await notify(recipient, 'TrustNest ' + action + ' update: ' + status, {
      listing: '/dashboard#listings', verification: '/owner', report: '/dashboard#reports', service: '/services',
    }[action]);
    return privateJson({ message: 'Moderation updated.' });
  } catch {
    return problem('Moderation is temporarily unavailable.', 503);
  }
}
