const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Protect all cart routes
router.use(authenticateToken);

/**
 * @route   GET /api/cart
 * @desc    View items in the user's cart
 */
router.get('/', async (req, res) => {
  try {
    // db.query adapter handles join with products for us automatically inside fallback
    const result = await db.query(
      'SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image_url, p.volume_liters, p.category, p.stock ' +
      'FROM cart_items c ' +
      'JOIN products p ON c.product_id = p.id ' +
      'WHERE c.user_id = $1',
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Fetch cart error:', err);
    return res.status(500).json({ error: 'Server error retrieving shopping cart.' });
  }
});

/**
 * @route   POST /api/cart
 * @desc    Add item to cart
 */
router.post('/', async (req, res) => {
  const { product_id, quantity } = req.body;
  const qty = parseInt(quantity || 1);

  if (!product_id) {
    return res.status(400).json({ error: 'Product ID is required.' });
  }

  try {
    // 1. Verify product exists and check stock
    const productResult = await db.query('SELECT * FROM products WHERE id = $1', [product_id]);
    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    const product = productResult.rows[0];

    // Check if enough stock is available
    if (product.stock < qty) {
      return res.status(400).json({ error: `Insufficient stock. Only ${product.stock} units available.` });
    }

    // 2. Insert or update cart item
    // In standard PG, we'd use:
    // INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity RETURNING *
    // Our db.query handles this safely
    await db.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)',
      [req.user.id, product_id, qty]
    );

    return res.status(201).json({ message: 'Product successfully added to cart.' });

  } catch (err) {
    console.error('Add cart item error:', err);
    return res.status(500).json({ error: 'Server error adding item to cart.' });
  }
});

/**
 * @route   PUT /api/cart/:id
 * @desc    Update quantity of an item in the cart
 */
router.put('/:id', async (req, res) => {
  const cartItemId = req.params.id;
  const { quantity } = req.body;
  const qty = parseInt(quantity);

  if (isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer.' });
  }

  try {
    // Verify item ownership and check stock limit
    // Fetch product details linked to this cart item
    const itemResult = await db.query(
      'SELECT c.id, c.user_id, c.product_id, p.stock, p.name ' +
      'FROM cart_items c JOIN products p ON c.product_id = p.id ' +
      'WHERE c.id = $1',
      [cartItemId]
    );

    if (itemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }

    const item = itemResult.rows[0];

    // Check owner
    if (item.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Unauthorized cart modification.' });
    }

    // Check stock limit
    if (item.stock < qty) {
      return res.status(400).json({ error: `Only ${item.stock} units of ${item.name} are available.` });
    }

    // Update quantity
    await db.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [qty, cartItemId]);
    return res.json({ message: 'Cart quantity updated successfully.' });

  } catch (err) {
    console.error('Update cart item error:', err);
    return res.status(500).json({ error: 'Server error updating cart quantity.' });
  }
});

/**
 * @route   DELETE /api/cart/:id
 * @desc    Remove an item from the cart
 */
router.delete('/:id', async (req, res) => {
  const cartItemId = req.params.id;

  try {
    // Verify ownership
    const itemResult = await db.query('SELECT * FROM cart_items WHERE id = $1', [cartItemId]);
    if (itemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }

    if (itemResult.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Unauthorized.' });
    }

    // Delete item
    await db.query('DELETE FROM cart_items WHERE id = $1', [cartItemId]);
    return res.json({ message: 'Item removed from cart.' });

  } catch (err) {
    console.error('Delete cart item error:', err);
    return res.status(500).json({ error: 'Server error removing item from cart.' });
  }
});

module.exports = router;
