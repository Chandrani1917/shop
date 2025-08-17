const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name must be within 100 characters'],
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: {
      values: ['Grocery', 'Vegetable', 'Fish', 'Meat', 'Dairy', 'Fruit', 'Bakery', 'Others'],
      message: 'Please select a valid category'
    }
  },
  unit: {
    type: String,
    required: [true, 'Please select a unit'],
    enum: {
      values: ['Kg', 'Gram', 'Liter', 'Ml', 'Piece', 'Packet', 'Dozen'],
      message: 'Please select a valid unit'
    }
  },
  price: {
    type: Number,
    required: [true, 'Price is required']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // supplier
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
