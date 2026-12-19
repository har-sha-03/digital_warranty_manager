import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/constants.js';
import {
  calculateExpiryDate,
  getDaysRemaining,
  getWarrantyStatus,
  startOfUtcDay,
} from '../utils/warranty.js';

const productSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    brand: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, enum: CATEGORIES },
    purchaseDate: { type: Date, required: true },
    warrantyMonths: { type: Number, required: true, min: 1, max: 120, validate: Number.isInteger },
    // Calculated by the server. Never read from the request body.
    warrantyStartDate: { type: Date },
    warrantyExpiryDate: { type: Date, index: true },
    price: { type: Number, min: 0, default: 0 },
    storeName: { type: String, trim: true, maxlength: 100, default: '' },
    serialNumber: { type: String, trim: true, maxlength: 100, default: '' },
    billUrl: { type: String, default: '' },
    warrantyDocumentUrl: { type: String, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        delete ret.id;
        return ret;
      },
    },
  }
);

productSchema.index({ userId: 1, createdAt: -1 });

// Keep start and expiry dates in sync with purchase date and duration on every save.
productSchema.pre('validate', function () {
  if (this.purchaseDate && Number.isInteger(this.warrantyMonths)) {
    this.warrantyStartDate = startOfUtcDay(this.purchaseDate);
    this.warrantyExpiryDate = calculateExpiryDate(this.purchaseDate, this.warrantyMonths);
  }
});

// Status is always computed from today's date, never stored, so it cannot go stale or be edited.
productSchema.virtual('daysRemaining').get(function () {
  return this.warrantyExpiryDate ? getDaysRemaining(this.warrantyExpiryDate) : null;
});

productSchema.virtual('warrantyStatus').get(function () {
  return this.warrantyExpiryDate ? getWarrantyStatus(getDaysRemaining(this.warrantyExpiryDate)) : null;
});

export default mongoose.model('Product', productSchema);
