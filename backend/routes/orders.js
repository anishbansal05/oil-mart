const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Protect all order routes
router.use(authenticateToken);

/**
 * @route   POST /api/orders
 * @desc    Checkout and create a new order
 */
router.post('/', async (req, res) => {
  const { shipping_address, payment_method } = req.body;

  if (!shipping_address || !payment_method) {
    return res.status(400).json({ error: 'Shipping address and payment method are required.' });
  }

  try {
    // 1. Fetch user's cart items
    const cartResult = await db.query(
      'SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.stock ' +
      'FROM cart_items c JOIN products p ON c.product_id = p.id ' +
      'WHERE c.user_id = $1',
      [req.user.id]
    );

    if (cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Your shopping cart is empty.' });
    }

    const cartItems = cartResult.rows;

    // 2. Validate stock availability for all items in cart
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for "${item.name}". Only ${item.stock} left, but you have ${item.quantity} in your cart.`
        });
      }
    }

    // 3. Calculate total amount
    let totalAmount = 0;
    cartItems.forEach(item => {
      totalAmount += parseFloat(item.price) * item.quantity;
    });

    // 4. Create order record
    const orderInsert = await db.query(
      'INSERT INTO orders (user_id, status, total_amount, shipping_address, payment_method) ' +
      'VALUES ($1, $2, $3, $4, $5) RETURNING id, status, total_amount, created_at',
      [req.user.id, 'Pending', totalAmount, shipping_address, payment_method]
    );

    const newOrder = orderInsert.rows[0];
    const orderId = newOrder.id;

    // 5. Create order items and update product stocks
    for (const item of cartItems) {
      // Create line item record
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price_per_unit) VALUES ($1, $2, $3, $4)',
        [orderId, item.product_id, item.quantity, item.price]
      );

      // Deduct stock in PostgreSQL (our fallback db already intercepts INSERT INTO ORDER_ITEMS and deducts stock)
      // We still issue the update so that if running on real PostgreSQL, it executes correctly
      await db.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // 6. Clear user's cart
    await db.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);

    return res.status(201).json({
      message: 'Order placed successfully.',
      order: {
        id: orderId,
        total_amount: totalAmount,
        status: newOrder.status,
        created_at: newOrder.created_at
      }
    });

  } catch (err) {
    console.error('Checkout error:', err);
    return res.status(500).json({ error: 'Server error processing your order checkout.' });
  }
});

/**
 * @route   GET /api/orders
 * @desc    Get order history for logged-in user
 */
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM orders WHERE user_id = $1', [req.user.id]);
    return res.json(result.rows);
  } catch (err) {
    console.error('Fetch order history error:', err);
    return res.status(500).json({ error: 'Server error fetching order history.' });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get specific order details
 */
router.get('/:id', async (req, res) => {
  const orderId = req.params.id;

  try {
    const orderResult = await db.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const order = orderResult.rows[0];

    // Verify ownership
    if (order.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Unauthorized.' });
    }

    return res.json(order);
  } catch (err) {
    console.error('Fetch order detail error:', err);
    return res.status(500).json({ error: 'Server error fetching order details.' });
  }
});

module.exports = router;
