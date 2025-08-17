const express = require('express');
const router = express.Router();
const Supplier = require('../modules/supplierSchema');
const passport = require('passport');

// ১. নতুন দোকান যোগ করা
router.post('/newstoreadd', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, address, contact } = req.body;

    const exists = await Supplier.findOne({ name, createdBy: req.user._id });
    if (exists) {
      return res.status(400).json({
        success: false,
        error: 'এই নামে ইতিমধ্যে একটি দোকান আছে'
      });
    }


    const supplier = await Supplier.create({
      name,
      address,
      contact,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: supplier
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ২. সব দোকানের লিস্ট
router.get('/allstore', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { search } = req.query;
    let query = { createdBy: req.user._id };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const suppliers = await Supplier.find(query).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: suppliers.length,
      data: suppliers
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ৩. নির্দিষ্ট দোকান দেখা
router.get('/findonestore/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!supplier) {
      return res.status(404).json({ success: false, error: 'দোকান পাওয়া যায়নি' });
    }

    res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ৪. দোকান আপডেট
router.put('/updatestore/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, address, contact } = req.body;

    const supplier = await Supplier.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { name, address, contact, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!supplier) {
      return res.status(404).json({ success: false, error: 'দোকান পাওয়া যায়নি' });
    }

    res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ৫. দোকান ডিলিট
router.delete('/deletestore/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const supplier = await Supplier.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!supplier) {
      return res.status(404).json({ success: false, error: 'দোকান পাওয়া যায়নি' });
    }

    res.status(200).json({ success: true, message: 'দোকান ডিলিট করা হয়েছে' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
