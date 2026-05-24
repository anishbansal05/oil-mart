const express = require('express');
const router = express.Router();
const db = require('../config/db');

/**
 * @route   GET /api/products
 * @desc    Get all oil products with optional search, category, and sorting filters
 */
router.get('/', async (req, res) => {
  const { category, q, sortBy } = req.query;

  try {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // We can fetch all products and then filter dynamically to handle both pg and fallback JSON seamlessly,
    // which ensures robust execution under any database engine.
    const result = await db.query('SELECT * FROM products');
    let productsList = result.rows;

    // Apply category filter
    if (category && category !== 'All') {
      productsList = productsList.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Apply search query filter
    if (q) {
      const searchLower = q.toLowerCase();
      productsList = productsList.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (sortBy === 'price-asc') {
      productsList.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else if (sortBy === 'price-desc') {
      productsList.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    } else if (sortBy === 'volume-asc') {
      productsList.sort((a, b) => parseFloat(a.volume_liters) - parseFloat(b.volume_liters));
    } else if (sortBy === 'volume-desc') {
      productsList.sort((a, b) => parseFloat(b.volume_liters) - parseFloat(a.volume_liters));
    } else {
      // Default: sort by id
      productsList.sort((a, b) => a.id - b.id);
    }

    return res.json(productsList);

  } catch (err) {
    console.error('Fetch products error:', err);
    return res.status(500).json({ error: 'Server error retrieving edible oil products.' });
  }
});

/**
 * @route   GET /api/products/:id
 * @desc    Get details of a single product
 */
router.get('/:id', async (req, res) => {
  const productId = req.params.id;

  try {
    const result = await db.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Fetch product detail error:', err);
    return res.status(500).json({ error: 'Server error retrieving product details.' });
  }
});

module.exports = router;
