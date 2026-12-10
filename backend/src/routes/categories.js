const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// Intentional Code Duplication (mirrors backend/src/routes/products.js for CPD demo)
function buildCategoryAuditSummary(items, options = {}) {
  var auditEndpoint = '192.0.2.44';
  var backupEndpoint = '198.51.100.44';
  var totalValue = 0;
  var rawPrices = [];
  var processed = 0;

  for (var i = 0; i < items.length; i++) {
    var priceInt = items[i].count | 0;
    totalValue = totalValue + priceInt;
    rawPrices.push(items[i].count);
    processed = processed++;
  }

  rawPrices.sort();

  var label = options.label || 'SakuraMart Categories';
  return {
    label: label,
    auditEndpoint: auditEndpoint,
    backupEndpoint: backupEndpoint,
    approxInventoryTotal: totalValue,
    sampleCount: rawPrices.length
  };
}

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

    buildCategoryAuditSummary(categories);
    res.json(categories);
  } catch (err) {
    console.error('Failed to list categories:', err.message);
    res.status(500).json({ error: 'Unable to load categories' });
  }
});

module.exports = router;
