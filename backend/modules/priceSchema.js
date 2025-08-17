// models/priceSchema.js
const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'প্রোডাক্ট সিলেক্ট করুন']
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: [true, 'সাপ্লায়ার সিলেক্ট করুন']
  },
  price: {
    type: Number,
    required: [true, 'দাম লিখুন'],
    min: [0.01, 'দাম ০ এর বেশি হতে হবে']
  },
  unit: {
    type: String,
    required: [true, 'একক লিখুন'],
    enum: ['kg', 'গ্রাম', 'লিটার', 'মিলি', 'পিস', 'প্যাকেট', 'ডজন']
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isCurrent: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    maxlength: [200, 'নোট ২০০ অক্ষরের মধ্যে হতে হবে']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Ensure only one current price per product-supplier combination
priceSchema.index({ product: 1, supplier: 1, isCurrent: 1 }, { unique: true, partialFilterExpression: { isCurrent: true } });

// Update previous current price when new one is added
priceSchema.pre('save', async function(next) {
  if (this.isNew && this.isCurrent) {
    await this.constructor.updateMany(
      { product: this.product, supplier: this.supplier, isCurrent: true },
      { $set: { isCurrent: false } }
    );
  }
  next();
});

const Price = mongoose.model('Price', priceSchema);

module.exports = Price;