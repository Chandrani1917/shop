// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const Product = require('../modules/productSchema');
const passport = require('passport');

// ১. নতুন প্রোডাক্ট যোগ করা (same name allowed for different suppliers)
router.post('/newProduct', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, category, unit, createdBy } = req.body; // createdBy = supplier ID

    // একই নাম + supplier combination চেক করা
    const exists = await Product.findOne({ 
      name, 
      createdBy
    });
    
    if (exists) {
      return res.status(400).json({ 
        success: false,
        error: 'এই supplier এর জন্য একই নামে প্রোডাক্ট ইতিমধ্যে আছে'
      });
    }

    const product = await Product.create({
      name,
      category,
      unit,
      createdBy
    });

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ২. সব প্রোডাক্টের লিস্ট (supplier-wise filter optional)
router.get('/allProduct', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { search, category, supplier } = req.query; // supplier query parameter
    let query = { isActive: true };

    if (supplier) query.createdBy = supplier;
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;

    const products = await Product.find(query).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ৩. নির্দিষ্ট প্রোডাক্ট দেখা
router.get('/singleProduct/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('priceHistory purchaseHistory');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'প্রোডাক্ট পাওয়া যায়নি'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ৪. প্রোডাক্ট আপডেট
router.put('/updateProduct/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, category, unit, isActive, createdBy } = req.body;

    // check for duplicate on update
    const exists = await Product.findOne({
      _id: { $ne: req.params.id },
      name,
      createdBy
    });
    if (exists) {
      return res.status(400).json({
        success: false,
        error: 'এই supplier এর জন্য একই নামে প্রোডাক্ট ইতিমধ্যে আছে'
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, category, unit, isActive, createdBy, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'প্রোডাক্ট পাওয়া যায়নি'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ৫. প্রোডাক্ট ডিলিট (Hard Delete)
router.delete('/deleteProduct/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'প্রোডাক্ট পাওয়া যায়নি'
      });
    }

    res.status(200).json({
      success: true,
      message: 'প্রোডাক্ট ডাটাবেস থেকে ডিলিট করা হয়েছে',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }

  router.get("/compare/:name", async (req, res) => {
  try {
    const { name } = req.params;
    const products = await Product.find({ name: new RegExp(name, "i") })
      .populate("supplierId", "name")
      .sort({ price: 1 }); // কম দাম আগে

    res.json({ data: products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

});

module.exports = router;
