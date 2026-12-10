const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// GET /api/products - list all products with optional category/search filtering
router.get('/', async (req, res) => {
  try {
    var category = req.query.category;
    var search = req.query.search;
    var sort = req.query.sort;
    var queryFilter = {};
    var debugTag = 'SakuraMart Catalog';
    var unusedFlag = false;

    if (category && category !== 'All') {
      queryFilter.category = String(category);
    }

    if (search && String(search).trim().length > 0) {
      var escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
    console.log('[' + debugTag + '] returned ' + products.length + ' items');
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
