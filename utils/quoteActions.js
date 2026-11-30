import { LocalService, ServiceQuote } from '@/models/Marketplace';
import User from '@/models/User';
import { publicMarket } from '@/config/marketMode.mjs';
import { counties, validCalendarDate } from '@/utils/marketplace.mjs';
import { euroCents, quoteTransitions } from '@/utils/quotes.mjs';
import { cleanText, notify, privateJson, problem, validId } from '@/utils/workspace';

export function eligibleService() {
  return { status: 'approved', ...(publicMarket() ? { marketApproved: true } : {}) };
}

const futureDate = value => typeof value === 'string' && validCalendarDate(value) && value >= new Date().toISOString().slice(0, 10);

export async function changeQuote(action, body, userId, role) {
  if (!['tenant', 'landlord'].includes(role)) return problem('A marketplace account is required.', 403);
  if (!validId(body.id)) return problem('Invalid quote or business.');
  if (action === 'quote-setting') {
    if (typeof body.enabled !== 'boolean') return problem('Choose whether to receive quote requests.');
    const result = await LocalService.updateOne({ _id: body.id, owner: userId, ...eligibleService() }, { $set: { acceptsQuotes: body.enabled } });
    return result.matchedCount ? privateJson({ message: 'Quote setting saved.' }) : problem('Approved business unavailable.', 404);
  }
  if (action === 'quote-request') {
    const town = cleanText(body.town ?? '', 80);
    const detail = cleanText(body.detail, 1200);
    const preferredDate = body.preferredDate ?? '';
    const budgetCents = body.budget ? euroCents(body.budget) : undefined;
    if (!counties.includes(body.county) || town === null || !detail || (preferredDate !== '' && !futureDate(preferredDate)) ||
        (body.budget !== undefined && typeof body.budget !== 'string') || budgetCents === null) return problem('Check the request details.');
    const service = await LocalService.findOne({ _id: body.id, owner: { $ne: userId }, acceptsQuotes: true, ...eligibleService() }).select('owner').lean();
    if (!service || !await User.exists({ _id: service.owner, suspended: { $ne: true }, deleted: { $ne: true } })) return problem('This business is not accepting requests.', 404);
    await ServiceQuote.create({ service: service._id, customer: userId, provider: service.owner, town, detail, preferredDate, budgetCents, county: body.county });
    await notify(service.owner, 'New service quote request', '/provider#quotes');
    return privateJson({ message: 'Quote request submitted.' }, 201);
  }
  const { side, from, stage } = body;
  const note = cleanText(body.note ?? '', 600);
  const amountCents = stage === 'quote-submitted' ? euroCents(body.amount) : undefined;
  const appointmentDate = stage === 'scheduled' ? body.appointmentDate : undefined;
  if (!quoteTransitions(side, from).includes(stage) || note === null || amountCents === null ||
      (stage === 'scheduled' && !futureDate(appointmentDate))) return problem('Check the quote status and required details.');
  const match = { _id: body.id, [side]: userId, status: from };
  const update = {
    $set: { status: stage, ...(amountCents ? { amountCents } : {}), ...(appointmentDate ? { appointmentDate } : {}) },
    $push: { activity: { $each: [{ side, status: stage, note, at: new Date() }], $slice: -30 } },
  };
  const quote = await ServiceQuote.findOneAndUpdate(match, update, { runValidators: true }).select('provider customer').lean();
  if (!quote) return problem('Quote changed or is unavailable.', 404);
  await notify(side === 'customer' ? quote.provider : quote.customer, 'Service quote updated', side === 'customer' ? '/provider#quotes' : '/dashboard/quotes');
  return privateJson({ message: 'Quote updated.' });
}
