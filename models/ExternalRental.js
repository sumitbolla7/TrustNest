import { Schema, model, models } from 'mongoose';

const schema = new Schema({
  source: { type: String, required: true }, sourceId: { type: String, required: true },
  provider: String, url: String, title: String, county: String, town: String, type: String,
  rent: Number, frequency: String, currency: String, monthlyRent: Number,
  checkedOn: String, expiresOn: String, permission: { type: String, select: false },
  status: { type: String, enum: ['pending', 'active', 'archived'], default: 'pending', required: true },
}, { timestamps: true, strict: 'throw' });
schema.index({ source: 1, sourceId: 1 }, { unique: true });
schema.index({ status: 1, county: 1, checkedOn: -1 });
export default models.ExternalRental || model('ExternalRental', schema);
