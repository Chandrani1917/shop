// models/supplierSchema.js
const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'দোকানের নাম অবশ্যই দিতে হবে'],
    trim: true,
    maxlength: [100, 'দোকানের নাম ১০০ অক্ষরের মধ্যে হতে হবে'],
    unique: true
  },
  address: {
    type: String,
    required: [true, 'ঠিকানা দিতে হবে'],
    trim: true,
    minlength: [10, 'ঠিকানা কমপক্ষে ১০ অক্ষর দীর্ঘ হতে হবে']
  },

   contact: {
  type: String,
  required: true,
  match: [/^\+91\d{10}$/, '{VALUE} সঠিক মোবাইল নম্বর নয়! (+91XXXXXXXXXX ফরম্যাটে দিন)']


  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  logo: {
    type: String,
    default: 'default_supplier.jpg'
  },
  type: {
    type: String,
    enum: ['grocery', 'pharmacy', 'electronics', 'general'],
    default: 'general'
  }
}, {timestamps: true, // createdAt and updatedAt fields auto-added
});

const Supplier = mongoose.model('Supplier', supplierSchema);

module.exports = Supplier;