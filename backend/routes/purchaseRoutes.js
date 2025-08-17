// routes/purchaseRoutes.js
const express = require('express');
const router = express.Router();
const Purchase = require('../modules/purchaseSchema'); // models/modules সংশোধন
const Product = require('../modules/productSchema');
const Supplier = require('../modules/supplierSchema'); // purchaseSchema থেকে সংশোধন
const passport = require('passport');
const mongoose = require('mongoose'); // mongoose ইম্পোর্ট যোগ করুন

// ১. নতুন কেনাকাটা রেকর্ড
router.post('/newpurchase', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { product, supplier, quantity, unit, pricePerUnit, notes, purchaseDate } = req.body;

    // ID ভ্যালিডেশন
    if (!mongoose.Types.ObjectId.isValid(product) || !mongoose.Types.ObjectId.isValid(supplier)) {
      return res.status(400).json({
        success: false,
        error: 'অবৈধ প্রোডাক্ট বা সাপ্লায়ার আইডি'
      });
    }

    // প্রোডাক্ট এবং সাপ্লায়ার ভ্যালিডেশন
    const [productExists, supplierExists] = await Promise.all([
      Product.findOne({ _id: product, createdBy: req.user._id }),
      Supplier.findOne({ _id: supplier, createdBy: req.user._id })
    ]);

    if (!productExists || !supplierExists) {
      return res.status(404).json({
        success: false,
        error: 'প্রোডাক্ট বা সাপ্লায়ার পাওয়া যায়নি'
      });
    }

    const purchase = await Purchase.create({
      product,
      supplier,
      quantity,
      unit: unit || productExists.unit, // প্রোডাক্টের ডিফল্ট ইউনিট ব্যবহার
      pricePerUnit,
      totalPrice: quantity * pricePerUnit,
      notes,
      purchaseDate: purchaseDate || Date.now(),
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: await Purchase.findById(purchase._id)
        .populate('product', 'name category unit')
        .populate('supplier', 'name contact')
    });

  } catch (error) {
    console.error('Purchase Error:', error); // লগ যোগ করুন
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ২. সব কেনাকাটা দেখা
router.get('/showallPurchase', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { product, supplier, startDate, endDate } = req.query;
    let query = { createdBy: req.user._id };

    if (product) query.product = product;
    if (supplier) query.supplier = supplier;
    if (startDate || endDate) {
      query.purchaseDate = {};
      if (startDate) query.purchaseDate.$gte = new Date(startDate);
      if (endDate) query.purchaseDate.$lte = new Date(endDate);
    }

    const purchases = await Purchase.find(query)
      .populate('product', 'name category unit')
      .populate('supplier', 'name contact')
      .sort('-purchaseDate')
      .limit(100);

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ৩. নির্দিষ্ট কেনাকাটা দেখা
router.get('/specificPurchases/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: 'অবৈধ কেনাকাটা আইডি'
      });
    }

    const purchase = await Purchase.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    })
    .populate('product', 'name category unit')
    .populate('supplier', 'name address contact');

    if (!purchase) {
      return res.status(404).json({
        success: false,
        error: 'কেনাকাটা রেকর্ড পাওয়া যায়নি'
      });
    }

    res.status(200).json({
      success: true,
      data: purchase
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ৪. খরচের রিপোর্ট (ডেইলি/মান্থলি/ইয়ারলি)
router.get('/Expensereports', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { type = 'monthly', year, month } = req.query;
    const match = { createdBy: req.user._id };
    let group, sort;

    // তারিখ ফিল্টার সেট করা
    const currentDate = new Date();
    const currentYear = year || currentDate.getFullYear();
    const currentMonth = month || currentDate.getMonth() + 1;

    if (type === 'daily') {
      match.purchaseDate = {
        $gte: new Date(currentYear, currentMonth - 1, 1),
        $lte: new Date(currentYear, currentMonth, 0)
      };
      group = { 
        _id: { $dayOfMonth: '$purchaseDate' },
        date: { $first: { $dateToString: { format: '%Y-%m-%d', date: '$purchaseDate' } } }
      };
      sort = { '_id': 1 };
    } 
    else if (type === 'monthly') {
      match.purchaseDate = {
        $gte: new Date(currentYear, 0, 1),
        $lte: new Date(currentYear, 11, 31)
      };
      group = { 
        _id: { $month: '$purchaseDate' },
        month: { $first: { $dateToString: { format: '%Y-%m', date: '$purchaseDate' } } }
      };
      sort = { '_id': 1 };
    } 
    else { // yearly
      group = { 
        _id: { $year: '$purchaseDate' },
        year: { $first: { $dateToString: { format: '%Y', date: '$purchaseDate' } } }
      };
      sort = { '_id': -1 };
    }

    const stats = await Purchase.aggregate([
      { $match: match },
      {
        $group: {
          ...group,
          totalSpent: { $sum: '$totalPrice' },
          totalPurchases: { $sum: 1 },
          products: { $addToSet: '$product' }
        }
      },
      { $sort: sort },
      {
        $project: {
          _id: 0,
          date: 1,
          month: 1,
          year: 1,
          totalSpent: 1,
          totalPurchases: 1,
          productCount: { $size: '$products' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      type,
      year: currentYear,
      month: type === 'daily' ? currentMonth : null,
      data: stats
    });
  } catch (error) {
    console.error('Report Error:', error); // লগ যোগ করুন
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;