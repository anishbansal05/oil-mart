const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Protect all admin routes
router.use(authenticateToken);
router.use(isAdmin);

/**
 * @route   POST /api/admin/products
 * @desc    Create a new edible oil product listing
 */
router.post('/products', async (req, res) => {
  const { name, description, price, stock, image_url, volume_liters, category } = req.body;

  if (!name || !price || !stock || !volume_liters || !category) {
    return res.status(400).json({ error: 'Please fill in all required fields (name, price, stock, volume, category).' });
  }

  try {
    const result = await db.query(
      'INSERT INTO products (name, description, price, stock, image_url, volume_liters, category) ' +
      'VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, description, parseFloat(price), parseInt(stock), image_url, parseFloat(volume_liters), category]
    );

    return res.status(201).json({
      message: 'Product listing created successfully.',
      product: result.rows[0]
    });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ error: 'Server error listing new product.' });
  }
});

/**
 * @route   PUT /api/admin/products/:id
 * @desc    Update an existing edible oil product listing
 */
router.put('/products/:id', async (req, res) => {
  const productId = req.params.id;
  const { name, description, price, stock, image_url, volume_liters, category } = req.body;

  if (!name || !price || !stock || !volume_liters || !category) {
    return res.status(400).json({ error: 'Required fields are missing.' });
  }

  try {
    // Check if product exists
    const checkProduct = await db.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (checkProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Product listing not found.' });
    }

    const result = await db.query(
      'UPDATE products SET name = $1, description = $2, price = $3, stock = $4, image_url = $5, volume_liters = $6, category = $7 ' +
      'WHERE id = $8 RETURNING *',
      [name, description, parseFloat(price), parseInt(stock), image_url, parseFloat(volume_liters), category, productId]
    );

    return res.json({
      message: 'Product listing updated successfully.',
      product: result.rows[0]
    });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ error: 'Server error updating product listing.' });
  }
});

/**
 * @route   DELETE /api/admin/products/:id
 * @desc    Delete a product listing
 */
router.delete('/products/:id', async (req, res) => {
  const productId = req.params.id;

  try {
    // Check if product exists
    const checkProduct = await db.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (checkProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Product listing not found.' });
    }

    await db.query('DELETE FROM products WHERE id = $1', [productId]);
    return res.json({ message: 'Product listing removed successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ error: 'Server error removing product listing.' });
  }
});

/**
 * @route   GET /api/admin/orders
 * @desc    List all buyer orders
 */
router.get('/orders', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM orders');
    return res.json(result.rows);
  } catch (err) {
    console.error('Fetch admin orders error:', err);
    return res.status(500).json({ error: 'Server error fetching customer orders.' });
  }
});

/**
 * @route   PUT /api/admin/orders/:id
 * @desc    Update delivery status of an order
 */
router.put('/orders/:id', async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;

  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status value.' });
  }

  try {
    // Check if order exists
    const checkOrder = await db.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    if (checkOrder.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const result = await db.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, orderId]);
    return res.json({
      message: `Order status updated to "${status}".`,
      order: result.rows[0]
    });
  } catch (err) {
    console.error('Update order status error:', err);
    return res.status(500).json({ error: 'Server error updating order shipment status.' });
  }
});

/**
 * @route   GET /api/admin/stats
 * @desc    Get dashboard metrics and sales reports
 */
router.get('/stats', async (req, res) => {
  try {
    // To ensure full compatibility with the JSON db fallback, we load and aggregate metrics
    const ordersResult = await db.query('SELECT * FROM orders');
    const productsResult = await db.query('SELECT * FROM products');
    const usersResult = await db.query('SELECT * FROM users');

    const orders = ordersResult.rows;
    const products = productsResult.rows;
    const buyers = usersResult.rows.filter(u => u.role === 'buyer');

    let totalRevenue = 0;
    let pendingOrders = 0;
    let completedOrders = 0;

    orders.forEach(o => {
      if (o.status !== 'Cancelled') {
        totalRevenue += parseFloat(o.total_amount);
      }
      if (o.status === 'Pending' || o.status === 'Processing' || o.status === 'Shipped') {
        pendingOrders++;
      }
      if (o.status === 'Delivered') {
        completedOrders++;
      }
    });

    const lowStockAlerts = products.filter(p => p.stock < 10).map(p => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      category: p.category
    }));

    return res.json({
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      totalUsers: buyers.length,
      lowStockCount: lowStockAlerts.length,
      lowStockAlerts
    });

  } catch (err) {
    console.error('Fetch analytics stats error:', err);
    return res.status(500).json({ error: 'Server error retrieving analytics reports.' });
  }
});

module.exports = router;
