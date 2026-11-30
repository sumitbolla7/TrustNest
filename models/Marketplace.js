import { Schema, model, models } from 'mongoose';
import { enquiryStages } from '../utils/crm.mjs';
import { quoteStages } from '../utils/quotes.mjs';

const id = { type: Schema.Types.ObjectId, required: true };
const timestamps = { timestamps: true };
const define = (name, fields, indexes = []) => {
  const schema = new Schema(fields, timestamps);
  for (const [keys, options] of indexes) schema.index(keys, options);
  return models[name] || model(name, schema);
};
const status = (values, initial) => ({ type: String, enum: values, default: initial, required: true });
const stageEvent = new Schema({ from: String, to: String, at: Date, note: { type: String, maxlength: 400 } }, { _id: false });
export const Conversation = define('Conversation', {
  property: id, tenant: id, landlord: id, status: status(['open', 'answered', 'closed'], 'open'),
  enquiryStage: status(Object.keys(enquiryStages), 'new'),
  followUp: String,
  priority: { type: String, enum: ['normal', 'high'], default: 'normal' },
  stageHistory: [stageEvent],
}, [
  [{ property: 1, tenant: 1, landlord: 1 }, { unique: true }], [{ tenant: 1, updatedAt: -1 }], [{ landlord: 1, updatedAt: -1 }],
  [{ landlord: 1, enquiryStage: 1, updatedAt: -1 }],
]);
export const ThreadMessage = define('ThreadMessage', { conversation: id, sender: id, recipient: id, body: { type: String, required: true, maxlength: 4000 }, readAt: Date }, [[{ conversation: 1, createdAt: -1 }], [{ recipient: 1, readAt: 1 }]]);
export const Viewing = define('Viewing', { property: id, tenant: id, landlord: id, date: String, time: String, message: String, status: status(['pending', 'accepted', 'declined', 'cancelled', 'completed'], 'pending') }, [[{ tenant: 1, createdAt: -1 }], [{ landlord: 1, createdAt: -1 }]]);
export const RentalApplication = define('RentalApplication', {
  property: id, tenant: id, landlord: id,
  statement: { type: String, required: true, maxlength: 600 },
  status: status(['pending', 'reviewed', 'declined', 'withdrawn'], 'pending'),
}, [[{ property: 1, tenant: 1 }, { unique: true }], [{ tenant: 1, updatedAt: -1 }], [{ landlord: 1, updatedAt: -1 }]]);
export const Verification = define('Verification', {
  landlord: id, name: String, statement: String,
  capacity: { type: String, enum: ['owner', 'authorized-agent'] },
  reviewNote: { type: String, maxlength: 400 },
  reviewedAt: Date,
  status: status(['pending', 'needs-info', 'approved', 'rejected', 'suspended'], 'pending'),
}, [[{ landlord: 1 }, { unique: true }], [{ status: 1, updatedAt: -1 }]]);
export const ScamReport = define('ScamReport', { reporter: id, property: id, reason: String, description: String, status: status(['open', 'in-review', 'resolved', 'dismissed'], 'open') }, [[{ reporter: 1, property: 1 }, { unique: true }], [{ status: 1, updatedAt: -1 }]]);
export const Notification = define('Notification', { user: id, label: String, href: String, readAt: Date }, [[{ user: 1, readAt: 1, createdAt: -1 }]]);
export const AdminAudit = define('AdminAudit', { administrator: id, target: id, action: String, status: String, outcome: String, note: { type: String, maxlength: 400 } }, [[{ createdAt: -1 }]]);
export const LocalService = define('LocalService', {
  owner: id,
  name: { type: String, required: true, maxlength: 100 },
  category: { type: String, required: true, maxlength: 40 },
  county: { type: String, required: true, maxlength: 35 },
  website: { type: String, required: true, maxlength: 300 },
  marketApproved: { type: Boolean, default: false },
  acceptsQuotes: { type: Boolean, default: false },
  description: { type: String, required: true, maxlength: 600 },
  status: status(['pending', 'approved', 'rejected'], 'pending'),
}, [[{ status: 1, county: 1, category: 1 }], [{ owner: 1, website: 1 }, { unique: true }]]);

const quoteEvent = new Schema({
  side: { type: String, enum: ['customer', 'provider'] },
  status: { type: String, enum: Object.keys(quoteStages) },
  note: { type: String, maxlength: 600 }, at: Date,
}, { _id: false });

export const ServiceQuote = define('ServiceQuote', {
  service: id, customer: id, provider: id,
  county: { type: String, required: true, maxlength: 35 },
  town: { type: String, maxlength: 80 },
  detail: { type: String, required: true, maxlength: 1200 },
  preferredDate: String, appointmentDate: String,
  budgetCents: Number, amountCents: Number,
  status: status(Object.keys(quoteStages), 'new'),
  activity: [quoteEvent],
}, [[{ customer: 1, updatedAt: -1 }], [{ provider: 1, updatedAt: -1 }]]);
