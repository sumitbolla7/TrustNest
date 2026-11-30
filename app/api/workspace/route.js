import { publicMarket, publicRentalScope } from '@/config/marketMode.mjs';
import { readJsonObject } from '@/utils/requestBody.mjs';
import { workspaceFields } from '@/utils/actionFields.mjs';
import connectDB from '@/config/database';
import { getSessionUser } from '@/utils/getSessionUser';
import { sameOrigin } from '@/utils/security.mjs';
import { counties, validCalendarDate } from '@/utils/marketplace.mjs';
import { businessWebsite, serviceCategories } from '@/config/services.mjs';
import { savedSearchHref } from '@/utils/searchReturn.mjs';
import { enquiryTransitions, validEnquiryStage } from '@/utils/crm.mjs';
import { changeQuote } from '@/utils/quoteActions';
import { writeLimit } from '@/utils/writeLimit';
import { reportReasons, viewingTransition } from '@/utils/workflow.mjs';
import { cleanText, notify, privateJson, problem, validId } from '@/utils/workspace';
import Property from '@/models/Property';
import User from '@/models/User';
import { Conversation, ThreadMessage, Viewing, Verification, ScamReport, Notification, LocalService, RentalApplication } from '@/models/Marketplace';

export async function GET(request) {
  const session = await getSessionUser();
  if (!session) return problem('Sign in first.', 401);
  const id = request.nextUrl.searchParams.get('conversation');
  if (!validId(id)) return problem('Invalid conversation.');
  try {
    const membership = { $or: [{ tenant: session.userId }, { landlord: session.userId }] };
    const conversation = await Conversation.findOne({ _id: id, ...membership }).select('property tenant landlord status enquiryStage createdAt updatedAt').lean();
    if (!conversation) return problem('Conversation not found.', 404);
    const messages = await ThreadMessage.find({ conversation: id }).sort({ createdAt: -1, _id: -1 }).limit(100).lean();
    return privateJson({ conversation, messages: messages.reverse() });
  } catch {
    return problem('Conversation unavailable.', 503);
  }
}

export async function POST(request) {
  if (!sameOrigin(request, process.env.NEXTAUTH_URL)) return problem('Forbidden origin', 403);
  const session = await getSessionUser();
  if (!session) return problem('Sign in first.', 401);
  const input = await readJsonObject(request, 12000, workspaceFields);
  if (input.status) return problem('Invalid request body.', input.status);
  const body = input.data;
  const { userId, user: { role } } = session;
  const action = body?.action;

  try {
    await connectDB();
    const limited = await writeLimit(userId, 'workspace', 35);
    if (limited) return limited;
    if (['quote-setting', 'quote-request', 'quote-update'].includes(action)) return await changeQuote(action, body, userId, role);
    if (action === 'enquiry-stage') {
      if (role !== 'landlord') return problem('Landlord access required.', 403);
      const { id, from, stage, followUp, priority } = body;
      const note = cleanText(body.note ?? '', 400);
      if (!validId(id) || !validEnquiryStage(from) || !validEnquiryStage(stage) ||
          (stage !== from && !enquiryTransitions(from).includes(stage)) ||
          typeof followUp !== 'string' || (followUp && !validCalendarDate(followUp)) ||
          !['normal', 'high'].includes(priority) || note === null) return problem('Check the stage and follow-up details.');
      const ownerQuery = { _id: id, landlord: userId, enquiryStage: from === 'new' ? { $in: ['new', null] } : from };
      const record = await Conversation.findOne(ownerQuery).select('tenant landlord property').lean();
      if (!record) return problem('Enquiry changed or is unavailable.', 404);
      const related = { tenant: record.tenant, landlord: record.landlord, property: record.property };
      if (stage !== from && ['viewing-requested', 'viewing-scheduled'].includes(stage) &&
          !await Viewing.exists({ ...related, status: stage === 'viewing-scheduled' ? 'accepted' : 'pending' })) {
        return problem('This stage requires a corresponding viewing request.', 409);
      }
      if (stage !== from && stage === 'application-received' &&
          !await RentalApplication.exists({ ...related, status: { $in: ['pending', 'reviewed'] } })) return problem('This stage requires a submitted application.', 409);
      const updated = await Conversation.updateOne(ownerQuery, {
        $set: { enquiryStage: stage, followUp, priority },
        $push: { stageHistory: { $each: [{ from, to: stage, at: new Date(), ...(note ? { note } : {}) }], $slice: -30 } },
      }, { runValidators: true });
      return updated.modifiedCount ? privateJson({ message: 'Enquiry pipeline updated.' }) : problem('Enquiry changed. Reload and try again.', 409);
    }
    if (action === 'search-save' || action === 'search-remove') {
      if (!['tenant', 'landlord'].includes(role)) return problem('A customer account is required.', 403);
      const href = savedSearchHref(body.href);
      if (!href) return problem('Check the search filters.');
      if (action === 'search-remove') {
        await User.updateOne({ _id: userId }, { $pull: { savedSearches: { href } } });
        return privateJson({ message: 'Search removed.' });
      }
      const name = cleanText(body.name, 60);
      if (!name) return problem('Enter a search name.');
      const result = await User.updateOne({
        _id: userId, 'savedSearches.9': { $exists: false }, 'savedSearches.href': { $ne: href },
      }, { $push: { savedSearches: { name, href } } }, { runValidators: true });
      return result.modifiedCount ? privateJson({ message: 'Search saved.' }, 201) : problem('This search is already saved or you have reached the ten-search limit.', 409);
    }
    if (action === 'service-submit') {
      if (!['tenant', 'landlord'].includes(role)) return problem('An applicant account is required.', 403);
      const name = cleanText(body.name, 100);
      const description = cleanText(body.description, 600);
      const website = businessWebsite(body.website);
      if (!name || !description || !website || !counties.includes(body.county) || !serviceCategories.includes(body.category)) return problem('Check your service details.');
      try {
        await LocalService.create({ owner: userId, name, description, website, county: body.county, category: body.category });
        return privateJson({ message: 'Service submitted for moderation.' }, 201);
      } catch (error) {
        if (error.code === 11000) return problem('This website already has a submission from your account.', 409);
        throw error;
      }
    }
    if (action === 'notification-read' || action === 'notifications-read') {
      if (action === 'notification-read' && !validId(body.id)) return problem('Invalid notification.');
      await Notification.updateMany({ user: userId, readAt: null, ...(action === 'notification-read' ? { _id: body.id } : {}) }, { $set: { readAt: new Date() } });
      return privateJson({ message: 'Notifications updated.' });
    }

    if (action === 'listing-status') {
      if (role !== 'landlord' || !validId(body.id)) return problem('Landlord access required.', 403);
      const transitions = { rented: ['active', null], active: ['rented'], pending: ['draft', 'rejected', 'rented'] };
      if (!Object.hasOwn(transitions, body.status)) return problem('Invalid listing status.');
      const reopening = publicMarket() && body.status === 'active';
      const updated = await Property.updateOne({ _id: body.id, owner: userId, is_demo: { $ne: true }, status: { $in: transitions[body.status] }, ...(reopening ? { marketApproved: true } : {}) }, { $set: { status: body.status } });
      return updated.modifiedCount ? privateJson({ message: 'Listing status updated.' }) : problem('Listing change unavailable.', 404);
    }

    if (action === 'verification') {
      if (!['tenant', 'landlord'].includes(role)) return problem('Tenant or landlord access required.', 403);
      const name = cleanText(body.name, 100);
      const statement = cleanText(body.statement, 600);
      const capacity = body.capacity;
      if (!name || !statement || (capacity !== undefined && !['owner', 'authorized-agent'].includes(capacity))) return problem('Check your verification details.');
      const previous = await Verification.findOne({ landlord: userId }).select('status').lean();
      if (previous && ['pending', 'approved', 'suspended'].includes(previous.status)) return problem('A verification submission is already on file.', 409);
      try {
        const submission = await Verification.updateOne(
          { landlord: userId, ...(previous ? { status: { $in: ['rejected', 'needs-info'] } } : { status: { $exists: false } }) },
          { $set: { name, statement, status: 'pending', ...(capacity ? { capacity } : {}) }, $unset: { reviewNote: '', reviewedAt: '' } },
          { upsert: !previous, runValidators: true },
        );
        if (!submission.modifiedCount && !submission.upsertedCount) return problem('A verification submission is already on file.', 409);
        return privateJson({ message: 'Verification submitted.' }, 201);
      } catch (error) {
        if (error.code === 11000) return problem('A verification submission is already on file.', 409);
        throw error;
      }
    }

    if (action === 'application-update') {
      if (!validId(body.id)) return problem('Invalid application.');
      const withdraw = body.status === 'withdrawn' && ['tenant', 'landlord'].includes(role);
      const review = role === 'landlord' && ['reviewed', 'declined'].includes(body.status);
      if (!withdraw && !review) return problem('Application change unavailable.', 403);
      const application = await RentalApplication.findOneAndUpdate({
        _id: body.id, [withdraw ? 'tenant' : 'landlord']: userId,
        status: { $in: withdraw ? ['pending', 'reviewed'] : ['pending'] },
      }, { $set: { status: body.status } });
      if (!application) return problem('Application change unavailable.', 404);
      await notify(withdraw ? application.landlord : application.tenant, 'Rental application: ' + body.status, '/dashboard#applications');
      return privateJson({ message: 'Application updated.' });
    }
    if (action === 'viewing-update') {
      const participant = role === 'landlord' && body.status === 'cancelled' ? 'tenant' : role;
      const from = viewingTransition(participant, body.status);
      if (!from || !validId(body.id)) return problem('Invalid viewing change.');
      const viewing = await Viewing.findOneAndUpdate({ _id: body.id, [participant]: userId, status: { $in: from } }, { $set: { status: body.status } }, { new: true }).lean();
      if (!viewing) return problem('Viewing request unavailable.', 404);
      await notify(participant === 'tenant' ? viewing.landlord : viewing.tenant, 'Viewing request: ' + body.status, '/dashboard#viewings');
      return privateJson({ message: 'Viewing updated.' });
    }

    if (action === 'message' || action === 'thread-read' || action === 'enquiry-status') {
      if (!validId(body.id)) return problem('Invalid conversation.');
      const conversation = await Conversation.findOne({ _id: body.id, $or: [{ tenant: userId }, { landlord: userId }] }).lean();
      if (!conversation) return problem('Conversation not found.', 404);
      if (action === 'thread-read') {
        await ThreadMessage.updateMany({ conversation: body.id, recipient: userId, readAt: null }, { $set: { readAt: new Date() } });
        return privateJson({ message: 'Messages marked as read.' });
      }
      if (action === 'enquiry-status') {
        if (String(conversation.landlord) !== userId || !['answered', 'closed'].includes(body.status)) return problem('Enquiry status cannot be changed.', 403);
        await Conversation.updateOne({ _id: body.id, landlord: userId, status: { $ne: 'closed' } }, { $set: { status: body.status } });
        await notify(conversation.tenant, 'Rental enquiry: ' + body.status, '/dashboard/conversations/' + body.id);
        return privateJson({ message: 'Enquiry updated.' });
      }
      const message = cleanText(body.message, 4000);
      if (!message || conversation.status === 'closed') return problem('Enter a message in an open conversation.');
      const recipient = String(conversation.tenant) === userId ? conversation.landlord : conversation.tenant;
      if (!await User.exists({ _id: recipient, suspended: { $ne: true } })) return problem('Recipient unavailable.', 404);
      await ThreadMessage.create({ conversation: conversation._id, sender: userId, recipient, body: message });
      await Conversation.updateOne({ _id: conversation._id, status: { $ne: 'closed' } }, { $set: { status: String(conversation.landlord) === userId ? 'answered' : 'open' } });
      await notify(recipient, 'New rental message', '/dashboard/conversations/' + conversation._id);
      return privateJson({ message: 'Message sent.' }, 201);
    }

    if (!['enquiry', 'viewing', 'report', 'application'].includes(action) || !validId(body.property)) return problem('Invalid rental request.');
    const property = await Property.findOne({ _id: body.property, ...publicRentalScope() }).select('owner is_demo').lean();
    if (!property || property.is_demo || !property.owner || String(property.owner) === userId) return problem('This listing cannot receive that request.', 404);

    if (action === 'report') {
      const description = cleanText(body.description, 2000);
      if (!reportReasons.includes(body.reason) || description === null) return problem('Choose a reason and check the description.');
      await ScamReport.create({ reporter: userId, property: property._id, reason: body.reason, description });
      return privateJson({ message: 'Report received for private review.' }, 201);
    }

    if (role !== 'tenant') return problem('Tenant access required.', 403);
    if (!await User.exists({ _id: property.owner, suspended: { $ne: true } })) return problem('This landlord cannot receive requests.', 404);
    if (action === 'application') {
      const statement = cleanText(body.statement, 600);
      if (!statement) return problem('Enter a short rental application.');
      await RentalApplication.create({ property: property._id, tenant: userId, landlord: property.owner, statement });
      await notify(property.owner, 'New rental application', '/dashboard#applications');
      return privateJson({ message: 'Application submitted.' }, 201);
    }
    if (action === 'viewing') {
      const message = cleanText(body.message, 600);
      if (typeof body.date !== 'string' || !validCalendarDate(body.date) || body.date < new Date().toISOString().slice(0, 10) ||
          typeof body.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.time) || message === null) return problem('Choose a future viewing date and valid time.');
      await Viewing.create({ property: property._id, tenant: userId, landlord: property.owner, date: body.date, time: body.time, message });
      await notify(property.owner, 'New viewing request', '/dashboard#viewings');
      return privateJson({ message: 'Viewing requested.' }, 201);
    }
    const message = cleanText(body.message, 4000);
    if (!message) return problem('Enter a rental enquiry.');
    const participants = { property: property._id, tenant: userId, landlord: property.owner };
    const conversation = await Conversation.findOneAndUpdate(participants, { $setOnInsert: { status: 'open' } }, { upsert: true, new: true });
    if (conversation.status === 'closed') return problem('This enquiry is closed.', 409);
    await ThreadMessage.create({ conversation: conversation._id, sender: userId, recipient: property.owner, body: message });
    await Conversation.updateOne({ _id: conversation._id }, { $set: { updatedAt: new Date() } });
    await notify(property.owner, 'New rental enquiry', '/dashboard/conversations/' + conversation._id);
    return privateJson({ message: 'Enquiry sent.', conversation: String(conversation._id) }, 201);
  } catch (error) {
    return error.code === 11000 ? problem('A submission already exists.', 409) : problem('This operation is temporarily unavailable.', 503);
  }
}
