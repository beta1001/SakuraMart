const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// GET /api/categories - list distinct categories with product counts
router.get('/', async (req, res) => {
  try {
    const grouped = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const categories = grouped.map((entry) => ({
      name: entry._id,
      count: entry.count
    }));

    res.json(categories);
  } catch (err) {
    console.error('Failed to list categories:', err.message);
    res.status(500).json({ error: 'Unable to load categories' });
  }
});

module.exports = router;
