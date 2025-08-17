// models/purchaseSchema.js
const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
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
  quantity: {
    type: Number,
    required: [true, 'পরিমাণ লিখুন'],
    min: [0.01, 'পরিমাণ ০ এর বেশি হতে হবে']
  },
  unit: {
    type: String,
    required: [true, 'একক লিখুন (কেজি, লিটার ইত্যাদি)'],
    enum: ['kg', 'liter', 'piece', 'packet', 'dozen']
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'দর লিখুন'],
    min: [1, 'দর ১ টাকার বেশি হতে হবে']
  },
  totalPrice: {
    type: Number,
    default: function() {
      return this.quantity * this.pricePerUnit;
    }
  },
  purchaseDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: {
    type: String,
    maxlength: [500, 'নোট ৫০০ অক্ষরের মধ্যে হতে হবে']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Auto-calculate total price before saving
purchaseSchema.pre('save', function(next) {
  if (this.isModified('quantity') || this.isModified('pricePerUnit')) {
    this.totalPrice = this.quantity * this.pricePerUnit;
  }
  next();
});

// Indexes for faster querying
purchaseSchema.index({ product: 1 });
purchaseSchema.index({ supplier: 1 });
purchaseSchema.index({ purchaseDate: -1 });

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = Purchase;