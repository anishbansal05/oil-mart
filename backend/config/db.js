const fs = require('fs');
const path = require('path');

const DB_JSON_PATH = path.join(__dirname, '../../database/db.json');
let pool = null;
let useFallback = false;
let fallbackDb = {
  users: [],
  products: [],
  cart_items: [],
  orders: [],
  order_items: []
};

// Initialize JSON database fallback with seed data
function initFallbackDb() {
  if (!fs.existsSync(path.dirname(DB_JSON_PATH))) {
    fs.mkdirSync(path.dirname(DB_JSON_PATH), { recursive: true });
  }

  if (fs.existsSync(DB_JSON_PATH)) {
    try {
      fallbackDb = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8'));
      console.log('  [✓] Fallback JSON Database loaded successfully.');
      return;
    } catch (e) {
      console.log('  [!] Fallback JSON Database corrupt, re-initializing.');
    }
  }

  // Pre-populate seed data in fallback DB (matching seeds.sql)
  fallbackDb.users = [
    {
      id: 1,
      name: 'AuraOil Admin',
      email: 'admin@auraoil.com',
      password_hash: '$2a$10$Qz8H6H47.1QsknO.VvUpceNsz3bB0T5f12xN7tZtFqH.VptWc1H5q', // admin123
      role: 'admin',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      name: 'John Doe',
      email: 'buyer@gmail.com',
      password_hash: '$2a$10$5N7eX1a7b8e/X8Q1Bf/6Oey.YV3h.cE9eC2e.FzX2c0v1q0v1q0v1', // buyer123
      role: 'buyer',
      created_at: new Date().toISOString()
    }
  ];

  fallbackDb.products = [
    {
      id: 1,
      name: 'Premium Cold-Pressed Mustard Oil',
      description: '100% pure, unrefined mustard oil extracted from high-quality mustard seeds using traditional wood-pressing methods. Retains natural aroma, pungency, and antioxidants. Perfect for traditional Indian cooking and pickles.',
      price: 199.00,
      stock: 50,
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Mustard',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Organic Kachi Ghani Mustard Oil (5 Liters Can)',
      description: 'Kachi Ghani cold-pressed mustard oil in a convenient 5L value pack. Extremely pungent, vitamin-enriched, and loaded with monounsaturated fatty acids (MUFA) for a healthy heart.',
      price: 949.00,
      stock: 30,
      image_url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
      volume_liters: 5.00,
      category: 'Mustard',
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Commercial Grade Mustard Oil Tin (15 Liters)',
      description: 'Heavy-duty 15-liter tin of premium pure mustard oil designed for large families, commercial kitchens, and festive preparations. Long shelf life and exceptional smoke point.',
      price: 2799.00,
      stock: 15,
      image_url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=500&auto=format&fit=crop&q=60',
      volume_liters: 15.00,
      category: 'Mustard',
      created_at: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Extra Virgin Olive Oil (First Cold Press)',
      description: 'Imported extra virgin olive oil from sun-drenched Mediterranean olive groves. Rich in oleic acid, polyphenols, and complex fruity notes. Ideal for salad dressings, gourmet drizzles, and low-heat sautéing.',
      price: 799.00,
      stock: 40,
      image_url: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Olive',
      created_at: new Date().toISOString()
    },
    {
      id: 5,
      name: 'Pure Olive Cooking Oil (Light & Subtle)',
      description: 'Refined olive oil blended with virgin olive oil to create a high smoke point, neutral-taste cooking oil. Perfect for everyday frying, baking, and roasting without altering dish flavors.',
      price: 649.00,
      stock: 25,
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Olive',
      created_at: new Date().toISOString()
    },
    {
      id: 6,
      name: 'Mediterranean Extra Virgin Olive Oil Value Pack',
      description: 'A magnificent 5-liter can of our finest extra virgin olive oil. Hand-picked estate olives cold pressed within 24 hours of harvest. Rich golden-green hue.',
      price: 3799.00,
      stock: 10,
      image_url: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60',
      volume_liters: 5.00,
      category: 'Olive',
      created_at: new Date().toISOString()
    },
    {
      id: 7,
      name: 'Pure Cold-Pressed Virgin Coconut Oil',
      description: '100% organic, raw, virgin coconut oil. Extracted from fresh, mature coconut meat without heat or chemical refining. Rich in medium-chain triglycerides (MCTs) and delightful fresh coconut fragrance.',
      price: 349.00,
      stock: 60,
      image_url: 'https://images.unsplash.com/photo-1622484211148-716598e04141?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Coconut',
      created_at: new Date().toISOString()
    },
    {
      id: 8,
      name: 'Traditional Wood-Pressed Coconut Oil (5 Liters)',
      description: 'Traditional coconut oil wood-pressed from premium sun-dried copra. Highly heat-stable, perfect for South Indian culinary delicacies, hair care, and skin hydration.',
      price: 1599.00,
      stock: 20,
      image_url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
      volume_liters: 5.00,
      category: 'Coconut',
      created_at: new Date().toISOString()
    },
    {
      id: 9,
      name: 'Premium Refined Sunflower Cooking Oil',
      description: 'Light, healthy, and highly refined sunflower oil rich in Vitamin A, D, and E. Neutral taste and extremely high smoke point make it the supreme choice for deep frying and everyday stir-fries.',
      price: 159.00,
      stock: 100,
      image_url: 'https://images.unsplash.com/photo-1589135799982-f728fa547071?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Sunflower',
      created_at: new Date().toISOString()
    },
    {
      id: 10,
      name: 'Refined Sunflower Oil Smart Canister (5 Liters)',
      description: 'Everyday value pack of refined sunflower oil. Packed in a sturdy, easy-pour canister. Keeps your cholesterol low and energy high.',
      price: 749.00,
      stock: 45,
      image_url: 'https://images.unsplash.com/photo-1589135799982-f728fa547071?w=500&auto=format&fit=crop&q=60',
      volume_liters: 5.00,
      category: 'Sunflower',
      created_at: new Date().toISOString()
    },
    {
      id: 11,
      name: 'Wood-Pressed Organic Groundnut Oil',
      description: 'Cold-pressed from premium, hand-selected local peanuts using traditional wooden ghani. Incredibly rich in nutty aroma, healthy fats, and natural Vitamin E. Excellent for frying and enhancing snack flavors.',
      price: 289.00,
      stock: 35,
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
      volume_liters: 1.00,
      category: 'Groundnut',
      created_at: new Date().toISOString()
    },
    {
      id: 12,
      name: 'Pure Groundnut Oil Double-Filtered (5 Liters)',
      description: 'Double-filtered groundnut oil designed for healthy everyday cooking. Free from chemical solvents, trans fats, and artificial additives. Premium 5-liter bottle.',
      price: 1299.00,
      stock: 25,
      image_url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
      volume_liters: 5.00,
      category: 'Groundnut',
      created_at: new Date().toISOString()
    }
  ];

  saveFallbackDb();
  console.log('  [✓] Fallback JSON Database initialized with seed data.');
}

function saveFallbackDb() {
  fs.writeFileSync(DB_JSON_PATH, JSON.stringify(fallbackDb, null, 2), 'utf8');
}

// Attempt to load pg and connect to Postgres
try {
  const { Pool } = require('pg');
  
  const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/oil_mart';
  
  pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 2000
  });

  // Test connection
  pool.query('SELECT NOW()', (err, res) => {
    if (err) {
      console.warn('  [!] PostgreSQL connection failed. Falling back to local JSON database mode.');
      useFallback = true;
      initFallbackDb();
    } else {
      console.log('  [✓] Connected to PostgreSQL Database.');
      useFallback = false;
    }
  });
} catch (e) {
  console.warn('  [!] PostgreSQL client package "pg" not available. Falling back to local JSON database mode.');
  useFallback = true;
  initFallbackDb();
}

/**
 * Universal query runner supporting both PostgreSQL and JSON database interception.
 */
async function query(text, params = []) {
  if (!useFallback && pool) {
    try {
      const res = await pool.query(text, params);
      return res;
    } catch (e) {
      console.error('PostgreSQL query error, attempting fallback execution:', e.message);
      // Fall through to JSON engine if pg query fails due to missing table or connection issue
    }
  }

  // Fallback JSON Engine (intercepts basic SQL commands)
  const queryStr = text.trim().replace(/\s+/g, ' ');
  const normalizedSql = queryStr.toUpperCase();
  
  let rows = [];
  
  // 1. SELECT USERS BY EMAIL
  if (normalizedSql.startsWith('SELECT * FROM USERS WHERE EMAIL =') || (normalizedSql.includes('FROM USERS') && normalizedSql.includes('EMAIL ='))) {
    const emailVal = params[0];
    rows = fallbackDb.users.filter(u => u.email.toLowerCase() === emailVal.toLowerCase());
  }
  // 2. SELECT USER BY ID
  else if (normalizedSql.startsWith('SELECT * FROM USERS WHERE ID =') || (normalizedSql.includes('FROM USERS') && normalizedSql.includes('ID ='))) {
    const idVal = parseInt(params[0]);
    rows = fallbackDb.users.filter(u => u.id === idVal);
  }
  // 3. INSERT USER
  else if (normalizedSql.startsWith('INSERT INTO USERS')) {
    const [name, email, password_hash, role] = params;
    
    // Check if user already exists
    const exists = fallbackDb.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      const err = new Error('duplicate key value violates unique constraint "users_email_key"');
      err.code = '23505';
      throw err;
    }

    const newUser = {
      id: fallbackDb.users.length ? Math.max(...fallbackDb.users.map(u => u.id)) + 1 : 1,
      name,
      email,
      password_hash,
      role: role || 'buyer',
      created_at: new Date().toISOString()
    };
    fallbackDb.users.push(newUser);
    saveFallbackDb();
    rows = [newUser];
  }
  // 4. SELECT PRODUCTS
  else if (normalizedSql.startsWith('SELECT * FROM PRODUCTS') || normalizedSql.includes('FROM PRODUCTS')) {
    // Basic sorting and filter intercept
    let filtered = [...fallbackDb.products];
    
    // If querying single product
    const productMatch = queryStr.match(/WHERE id\s*=\s*\$?1/i) || queryStr.match(/WHERE id\s*=\s*(\d+)/i);
    if (productMatch) {
      const prodId = parseInt(params[0] || productMatch[1]);
      rows = filtered.filter(p => p.id === prodId);
    } else {
      // Return all products
      rows = filtered;
    }
  }
  // 5. INSERT PRODUCT (ADMIN)
  else if (normalizedSql.startsWith('INSERT INTO PRODUCTS')) {
    const [name, description, price, stock, image_url, volume_liters, category] = params;
    const newProduct = {
      id: fallbackDb.products.length ? Math.max(...fallbackDb.products.map(p => p.id)) + 1 : 1,
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      image_url: image_url || 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
      volume_liters: parseFloat(volume_liters),
      category,
      created_at: new Date().toISOString()
    };
    fallbackDb.products.push(newProduct);
    saveFallbackDb();
    rows = [newProduct];
  }
  // 6. UPDATE PRODUCT (ADMIN)
  else if (normalizedSql.startsWith('UPDATE PRODUCTS')) {
    // Extract ID from params or query
    const prodId = parseInt(params[params.length - 1]);
    const [name, description, price, stock, image_url, volume_liters, category] = params;
    
    const idx = fallbackDb.products.findIndex(p => p.id === prodId);
    if (idx !== -1) {
      fallbackDb.products[idx] = {
        ...fallbackDb.products[idx],
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        image_url,
        volume_liters: parseFloat(volume_liters),
        category
      };
      saveFallbackDb();
      rows = [fallbackDb.products[idx]];
    }
  }
  // 7. DELETE PRODUCT (ADMIN)
  else if (normalizedSql.startsWith('DELETE FROM PRODUCTS')) {
    const prodId = parseInt(params[0]);
    fallbackDb.products = fallbackDb.products.filter(p => p.id !== prodId);
    saveFallbackDb();
    rows = [{ id: prodId }];
  }
  // 8. CART OPERATIONS
  else if (normalizedSql.includes('FROM CART_ITEMS') || normalizedSql.includes('INTO CART_ITEMS') || normalizedSql.includes('UPDATE CART_ITEMS') || normalizedSql.includes('DELETE FROM CART_ITEMS')) {
    if (normalizedSql.startsWith('SELECT') && normalizedSql.includes('USER_ID =')) {
      const userId = parseInt(params[0]);
      // Join cart items with products details
      const userCart = fallbackDb.cart_items.filter(c => c.user_id === userId);
      rows = userCart.map(item => {
        const prod = fallbackDb.products.find(p => p.id === item.product_id) || {};
        return {
          id: item.id,
          user_id: item.user_id,
          product_id: item.product_id,
          quantity: item.quantity,
          name: prod.name,
          price: prod.price,
          image_url: prod.image_url,
          volume_liters: prod.volume_liters,
          category: prod.category,
          stock: prod.stock
        };
      });
    }
    else if (normalizedSql.startsWith('INSERT INTO CART_ITEMS')) {
      const [userId, productId, quantity] = params;
      const uid = parseInt(userId);
      const pid = parseInt(productId);
      const qty = parseInt(quantity || 1);
      
      // Check if item exists in user cart
      const existing = fallbackDb.cart_items.find(c => c.user_id === uid && c.product_id === pid);
      if (existing) {
        // Increment quantity
        existing.quantity += qty;
        saveFallbackDb();
        rows = [existing];
      } else {
        const newCartItem = {
          id: fallbackDb.cart_items.length ? Math.max(...fallbackDb.cart_items.map(c => c.id)) + 1 : 1,
          user_id: uid,
          product_id: pid,
          quantity: qty
        };
        fallbackDb.cart_items.push(newCartItem);
        saveFallbackDb();
        rows = [newCartItem];
      }
    }
    else if (normalizedSql.startsWith('UPDATE CART_ITEMS')) {
      const qty = parseInt(params[0]);
      const cartItemId = parseInt(params[1]);
      const item = fallbackDb.cart_items.find(c => c.id === cartItemId);
      if (item) {
        item.quantity = qty;
        saveFallbackDb();
        rows = [item];
      }
    }
    else if (normalizedSql.startsWith('DELETE FROM CART_ITEMS')) {
      if (queryStr.includes('id =') || queryStr.includes('id=')) {
        const itemId = parseInt(params[0]);
        fallbackDb.cart_items = fallbackDb.cart_items.filter(c => c.id !== itemId);
      } else {
        const userId = parseInt(params[0]);
        fallbackDb.cart_items = fallbackDb.cart_items.filter(c => c.user_id !== userId);
      }
      saveFallbackDb();
      rows = [];
    }
  }
  // 9. ORDER OPERATIONS
  else if (normalizedSql.includes('ORDERS') || normalizedSql.includes('ORDER_ITEMS')) {
    if (normalizedSql.startsWith('INSERT INTO ORDERS')) {
      const [userId, total_amount, shipping_address, payment_method] = params;
      const newOrder = {
        id: fallbackDb.orders.length ? Math.max(...fallbackDb.orders.map(o => o.id)) + 1 : 1,
        user_id: parseInt(userId),
        status: 'Pending',
        total_amount: parseFloat(total_amount),
        shipping_address,
        payment_method,
        created_at: new Date().toISOString()
      };
      fallbackDb.orders.push(newOrder);
      saveFallbackDb();
      rows = [newOrder];
    }
    else if (normalizedSql.startsWith('INSERT INTO ORDER_ITEMS')) {
      const [orderId, productId, quantity, pricePerUnit] = params;
      const newItem = {
        id: fallbackDb.order_items.length ? Math.max(...fallbackDb.order_items.map(i => i.id)) + 1 : 1,
        order_id: parseInt(orderId),
        product_id: parseInt(productId),
        quantity: parseInt(quantity),
        price_per_unit: parseFloat(pricePerUnit)
      };
      
      // Subtract stock in fallback database
      const prod = fallbackDb.products.find(p => p.id === parseInt(productId));
      if (prod) {
        prod.stock = Math.max(0, prod.stock - parseInt(quantity));
      }

      fallbackDb.order_items.push(newItem);
      saveFallbackDb();
      rows = [newItem];
    }
    else if (normalizedSql.startsWith('SELECT') && normalizedSql.includes('FROM ORDERS')) {
      let filteredOrders = [...fallbackDb.orders];
      
      // If buyer, filter by user_id
      if (queryStr.includes('user_id =') || queryStr.includes('user_id=')) {
        const userId = parseInt(params[0]);
        filteredOrders = filteredOrders.filter(o => o.user_id === userId);
      }
      
      // Map details with items
      rows = filteredOrders.map(order => {
        const items = fallbackDb.order_items.filter(i => i.order_id === order.id).map(item => {
          const prod = fallbackDb.products.find(p => p.id === item.product_id) || {};
          return {
            id: item.id,
            product_id: item.product_id,
            quantity: item.quantity,
            price_per_unit: item.price_per_unit,
            name: prod.name,
            image_url: prod.image_url,
            volume_liters: prod.volume_liters
          };
        });
        
        // Find user name if exists
        const user = fallbackDb.users.find(u => u.id === order.user_id) || {};

        return {
          ...order,
          buyer_name: user.name || 'Anonymous',
          buyer_email: user.email || '',
          items
        };
      });
      
      // Sort orders descending
      rows.sort((a,b) => b.id - a.id);
    }
    else if (normalizedSql.startsWith('UPDATE ORDERS') && normalizedSql.includes('STATUS =')) {
      const status = params[0];
      const orderId = parseInt(params[1]);
      const order = fallbackDb.orders.find(o => o.id === orderId);
      if (order) {
        order.status = status;
        saveFallbackDb();
        rows = [order];
      }
    }
  }

  return { rows };
}

module.exports = {
  query,
  getPool: () => pool,
  isFallback: () => useFallback
};
