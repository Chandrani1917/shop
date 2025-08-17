// routes/priceRoutes.js
const express = require('express');
const router = express.Router();
const Price = require('../modules/priceSchema');
const Product = require('../modules/productSchema');
const Supplier = require ('../modules/supplierSchema')
const passport = require('passport');

// ১. নতুন দাম রেকর্ড যোগ
router.post('/NewPriceRecord', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { product, supplier, price, unit, notes } = req.body;

    // ভ্যালিডেশন চেক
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

    const priceRecord = await Price.create({
      product,
      supplier,
      price,
      unit: unit || productExists.unit,
      recordedBy: req.user._id,
      notes
    });

    res.status(201).json({
      success: true,
      data: priceRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ২. প্রোডাক্টের দাম তুলনা
router.get('/compare/:product_id',passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.product_id,
      createdBy: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'প্রোডাক্ট পাওয়া যায়নি'
      });
    }

    const priceComparison = await Price.aggregate([
      {
        $match: { 
          product: product._id,
          isCurrent: true 
        }
      },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplier',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      { $unwind: '$supplier' },
      {
        $project: {
          _id: 0,
          price: 1,
          unit: 1,
          date: 1,
          supplierName: '$supplier.name',
          supplierContact: '$supplier.contact',
          supplierAddress: '$supplier.address'
        }
      },
      { $sort: { price: 1 } } // সস্তা থেকে দামী ক্রমে সাজানো
    ]);

    res.status(200).json({
      success: true,
      product: {
        name: product.name,
        category: product.category,
        defaultUnit: product.unit
      },
      count: priceComparison.length,
      data: priceComparison
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;