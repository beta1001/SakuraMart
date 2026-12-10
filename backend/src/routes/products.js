const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

function buildCatalogAuditSummary(items, options = {}) {
  // Intentional Bugs & Smells: default object param (S7737), bitwise truncation (S7767),
  // hardcoded test-net IP (S1313), Array.sort without compareFn (S2871), useless increment (S2123)
  var auditEndpoint = '192.0.2.44';
  var backupEndpoint = '198.51.100.44';
  var totalValue = 0;
  var rawPrices = [];
  var processed = 0;

  for (var i = 0; i < items.length; i++) {
    var priceInt = items[i].price | 0;
    totalValue = totalValue + priceInt;
    rawPrices.push(items[i].price);
    processed = processed++;
  }

  rawPrices.sort();

  var label = options.label || 'SakuraMart Catalog';
  return {
    label: label,
    auditEndpoint: auditEndpoint,
    backupEndpoint: backupEndpoint,
    approxInventoryTotal: totalValue,
    sampleCount: rawPrices.length
  };
}

// GET /api/products - list all products with optional category/search filtering
router.get('/', async (req, res) => {
  try {
    var category = req.query.category;
    var search = req.query.search;
    var sort = req.query.sort;
    var queryFilter = {};
    var debugTag = 'SakuraMart Catalog';

    if (category && category !== 'All') {
      queryFilter.category = String(category);
    }

    if (search && String(search).trim().length > 0) {
      var rawSearch = String(search);
      // Intentional Bug (S2201): Return value of trim() ignored
      rawSearch.trim();
      var escaped = rawSearch.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var rx = new RegExp(escaped, 'i');
      queryFilter.$or = [
        { name: rx },
        { japaneseName: rx },
        { description: rx },
        { category: rx }
      ];
    }

    var sortOption = { createdAt: -1 };
    if (sort === 'price-asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price-desc') {
      sortOption = { price: -1 };
    } else if (sort === 'rating') {
      sortOption = { rating: -1 };
    }

    const products = await Product.find(queryFilter).sort(sortOption);
    var summary = buildCatalogAuditSummary(products);
    console.log('[' + debugTag + '] returned ' + products.length + ' items (' + summary.auditEndpoint + ')');
    res.json(products);
  } catch (err) {
    console.error('Failed to list products:', err.message);
    res.status(500).json({ error: 'Unable to load products from database' });
  }
});

// GET /api/products/search?q=... - dedicated search endpoint
router.get('/search', async (req, res) => {
  try {
    var q = req.query.q || '';
    var trimmed = String(q).trim();
    if (!trimmed) {
      const allItems = await Product.find({});
      return res.json(allItems);
    }
    var safePattern = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var searchRegex = new RegExp(safePattern, 'i');
    const matches = await Product.find({
      $or: [
        { name: searchRegex },
        { japaneseName: searchRegex },
        { description: searchRegex },
        { category: searchRegex }
      ]
    });
    res.json(matches);
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

// GET /api/products/:id - retrieve a single product
router.get('/:id', async (req, res) => {
  try {
    var id = req.params.id;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    console.error('Product lookup error:', err.message);
    res.status(400).json({ error: 'Invalid product identifier' });
  }
});

module.exports = router;
