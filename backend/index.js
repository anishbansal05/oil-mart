require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const ordersRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const db = require('./config/db'); // Warm up database pool

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React frontend can fetch from this server
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express built-in JSON body parser
app.use(express.json());

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Healthy',
    timestamp: new Date(),
    databaseMode: db.isFallback() ? 'JSON File Fallback' : 'PostgreSQL Active'
  });
});

// Serve frontend static files if we are in production
// Since Nginx serves `/var/www/html/oil-mart`, this is mostly for standard deployment patterns
app.use(express.static(path.join(__dirname, '../')));

// Fallback for SPA Routing (Serve index.html for undefined routes in subfolders)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../index.html'));
});

// Start the Express Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`========================================`);
  console.log(` AuraOil Mart Server listening on port ${PORT}`);
  console.log(` Environment Mode: ${process.env.NODE_ENV || 'Development'}`);
  console.log(`========================================`);
});
