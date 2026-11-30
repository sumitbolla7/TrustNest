export const quoteStages = {
  new: 'New request', contacted: 'Contacted', 'information-required': 'Information required',
  'quote-submitted': 'Quote submitted', accepted: 'Accepted', scheduled: 'Scheduled',
  'in-progress': 'In progress', completed: 'Completed', cancelled: 'Cancelled',
};

const providerMoves = {
  new: ['contacted', 'information-required', 'quote-submitted', 'cancelled'],
  contacted: ['information-required', 'quote-submitted', 'cancelled'],
  'information-required': ['contacted', 'quote-submitted', 'cancelled'],
  'quote-submitted': ['cancelled'],
  accepted: ['scheduled', 'cancelled'],
  scheduled: ['in-progress', 'cancelled'],
  'in-progress': ['completed'],
};

const customerMoves = {
  new: ['cancelled'], contacted: ['cancelled'], 'information-required': ['contacted', 'cancelled'],
  'quote-submitted': ['accepted', 'cancelled'], accepted: ['cancelled'], scheduled: ['cancelled'],
};

export function quoteTransitions(side, status) {
  if (side !== 'provider' && side !== 'customer') return [];
  const allowed = side === 'provider' ? providerMoves : customerMoves;
  return typeof status === 'string' && Object.hasOwn(allowed, status) ? allowed[status] : [];
}

export function euroCents(value) {
  if (typeof value !== 'string' || !/^\d{1,5}(?:\.\d{1,2})?$/.test(value)) return null;
  const cents = Math.round(Number(value) * 100);
  return cents > 0 ? cents : null;
}
