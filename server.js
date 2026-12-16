const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ─────────────────────────────────────────────────────────────────
// ── SSE CLIENTS ───────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────
let clients = [];
let deliveryTable = 'delivery_boy';
let deliveryIdField = 'delivery_boy_id';

function resolveDeliveryTable() {
  return new Promise(resolve => {
    db.query("SHOW TABLES LIKE 'delivery_boy'", (err, results) => {
      if (!err && results.length) return resolve();
      db.query("SHOW TABLES LIKE 'delivery_boys'", (err2, results2) => {
        if (!err2 && results2.length) {
          deliveryTable = 'delivery_boys';
          deliveryIdField = 'delivery_id';
        }
        resolve();
      });
    });
  });
}

function dynamicDeliveryQuery(sql, params, callback) {
  db.query(sql, params, (err, results) => {
    if (err && err.message && err.message.includes("doesn't exist") && deliveryTable === 'delivery_boy') {
      deliveryTable = 'delivery_boys';
      deliveryIdField = 'delivery_id';
      const fallbackSql = sql.replace(/delivery_boy/g, 'delivery_boys').replace(/delivery_boy_id/g, 'delivery_id');
      return db.query(fallbackSql, params, callback);
    }
    callback(err, results);
  });
}

async function ensureDatabaseSchema() {
  const tables = await queryPromise('SHOW TABLES');
  const tableNames = tables.map(row => Object.values(row)[0]);

  if (tableNames.includes('delivery_boys')) {
    deliveryTable = 'delivery_boys';
    deliveryIdField = 'delivery_id';
  }

  if (!tableNames.includes('delivery_boy') && !tableNames.includes('delivery_boys')) {
    await queryPromise(`CREATE TABLE delivery_boy (
      delivery_boy_id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100),
      password VARCHAR(50),
      status VARCHAR(50) DEFAULT 'available'
    )`);
    deliveryTable = 'delivery_boy';
    deliveryIdField = 'delivery_boy_id';
  }

  const hasAdminTable = await queryPromise("SHOW TABLES LIKE 'admin'");
  if (!hasAdminTable.length) {
    await queryPromise(`CREATE TABLE admin (
      admin_id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100),
      password VARCHAR(50)
    )`);
  }

  const adminExists = await queryPromise('SELECT admin_id FROM admin LIMIT 1');
  if (!adminExists.length) {
    await queryPromise("INSERT INTO admin (name, email, password) VALUES ('QuickBite Admin', 'admin@quickbite.com', 'admin123')");
  }

  const hasEmail = await queryPromise("SHOW COLUMNS FROM restaurants LIKE 'email'");
  const hasPassword = await queryPromise("SHOW COLUMNS FROM restaurants LIKE 'password'");
  if (!hasEmail.length) await queryPromise('ALTER TABLE restaurants ADD COLUMN email VARCHAR(100)');
  if (!hasPassword.length) await queryPromise('ALTER TABLE restaurants ADD COLUMN password VARCHAR(50)');

  const ownerExists = await queryPromise("SELECT restaurant_id FROM restaurants WHERE email = 'a2b@shop.com' LIMIT 1");
  if (!ownerExists.length) await queryPromise("UPDATE restaurants SET email = 'a2b@shop.com', password = 'shop123' WHERE restaurant_id = 1");

  const hasItems = await queryPromise("SHOW COLUMNS FROM orders LIKE 'items'");
  if (!hasItems.length) await queryPromise('ALTER TABLE orders ADD COLUMN items TEXT');
  const hasDeliveryId = await queryPromise("SHOW COLUMNS FROM orders LIKE 'delivery_id'");
  if (!hasDeliveryId.length) await queryPromise('ALTER TABLE orders ADD COLUMN delivery_id INT NULL');
  const hasCreatedAt = await queryPromise("SHOW COLUMNS FROM orders LIKE 'created_at'");
  if (!hasCreatedAt.length) await queryPromise("ALTER TABLE orders ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP");
  const hasReviews = await queryPromise("SHOW TABLES LIKE 'reviews'");
  if (!hasReviews.length) {
    await queryPromise(`CREATE TABLE reviews (
      review_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      order_id INT,
      rating INT,
      review_text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_order_review (user_id, order_id)
    )`);
  }}

function broadcast(event, data) {
  clients.forEach(client => {
    try {
      client.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    } catch (e) {}
  });
}

// ─────────────────────────────────────────────────────────────────
// ── API ENDPOINTS ─────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  clients.push(res);
  req.on('close', () => {
    clients = clients.filter(c => c !== res);
  });
});

app.get('/api/health', (req, res) => {
  res.json({ message: 'Food Delivery API is running ✅' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// LOGIN - All roles
app.post('/api/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Email, password, and role required' });
  }

  let table = '';
  if (role === 'user') table = 'users';
  else if (role === 'admin') table = 'admin';
  else if (role === 'delivery') table = deliveryTable;
  else if (role === 'owner') table = 'restaurants';
  else return res.status(400).json({ error: 'Invalid role' });

  const query = `SELECT * FROM ${table} WHERE email = ? AND password = ? LIMIT 1`;
  db.query(query, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(401).json({ error: 'Invalid credentials' });
    
    const user = results[0];
    res.json({
      id: user.user_id || user.admin_id || user.delivery_boy_id || user.delivery_id || user.restaurant_id,
      name: user.name || user.owner_name,
      email: user.email,
      role: role
    });
  });
});

// GET ALL RESTAURANTS
app.get('/api/restaurants', (req, res) => {
  db.query('SELECT * FROM restaurants ORDER BY name ASC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET SINGLE RESTAURANT
app.get('/api/restaurants/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM restaurants WHERE restaurant_id = ? LIMIT 1', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(404).json({ error: 'Restaurant not found' });
    res.json(results[0]);
  });
});

// GET RESTAURANT MENU
app.get('/api/restaurants/:id/menu', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY name ASC', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET DELIVERY BOYS
app.get('/api/delivery', (req, res) => {
  dynamicDeliveryQuery(`SELECT * FROM ${deliveryTable} ORDER BY name ASC`, [], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// UPDATE DELIVERY BOY STATUS
app.patch('/api/delivery/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status required' });

  dynamicDeliveryQuery(`UPDATE ${deliveryTable} SET status = ? WHERE ${deliveryIdField} = ?`, [status, id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, status });
  });
});

// GET STATS
app.get('/api/stats', (req, res) => {
  Promise.all([
    queryPromise('SELECT COUNT(*) as c FROM restaurants'),
    queryPromise('SELECT COUNT(*) as c FROM orders'),
    queryPromise('SELECT COUNT(*) as c FROM users'),
    queryPromise(`SELECT COUNT(*) as c FROM ${deliveryTable}`)
  ]).then(([rest, orders, users, delivery]) => {
    res.json({
      totalRestaurants: rest,
      totalOrders: orders,
      totalUsers: users,
      totalDelivery: delivery
    });
  }).catch(err => res.status(500).json({ error: err.message }));
});

// ADD MENU ITEM
app.post('/api/menu', (req, res) => {
  const { restaurant_id, name, price } = req.body;
  if (!restaurant_id || !name || !price) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  db.query('INSERT INTO menu_items (restaurant_id, name, price) VALUES (?, ?, ?)', [restaurant_id, name, price], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcast('menu_update', { restaurant_id });
    res.json({ success: true, item_id: result.insertId });
  });
});

// DELETE MENU ITEM
app.delete('/api/menu/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT restaurant_id FROM menu_items WHERE item_id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(404).json({ error: 'Item not found' });
    const restaurant_id = results[0].restaurant_id;
    
    db.query('DELETE FROM menu_items WHERE item_id = ?', [id], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      broadcast('menu_update', { restaurant_id });
      res.json({ success: true });
    });
  });
});

// PLACE ORDER
app.post('/api/orders', (req, res) => {
  const { user_id, restaurant_id, items, total_amount } = req.body;
  if (!user_id || !restaurant_id || total_amount == null) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const itemsPayload = items ? (typeof items === 'string' ? items : JSON.stringify(items)) : '';

  db.query(
    'INSERT INTO orders (user_id, restaurant_id, total_amount, status, items) VALUES (?, ?, ?, ?, ?)',
    [user_id, restaurant_id, total_amount, 'Preparing', itemsPayload],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      broadcast('order_update', { order_id: result.insertId, restaurant_id, user_id, status: 'Preparing' });
      res.json({ order_id: result.insertId, status: 'Preparing' });
    }
  );
});

// GET USER ORDERS
app.get('/api/orders/user/:id', (req, res) => {
  const { id } = req.params;
  db.query(`
    SELECT o.*, r.name as restaurant_name, r.city, d.name as delivery_boy,
           IFNULL(o.items, '') as items, o.total_amount as total_price, o.created_at,
           rev.review_id, rev.rating, rev.review_text
    FROM orders o
    LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
    LEFT JOIN ${deliveryTable} d ON o.delivery_id = d.${deliveryIdField}
    LEFT JOIN reviews rev ON rev.order_id = o.order_id AND rev.user_id = o.user_id
    WHERE o.user_id = ?
    ORDER BY o.order_id DESC
  `, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/users/:id/orders', (req, res) => {
  const { id } = req.params;
  db.query(`
    SELECT o.*, r.name as restaurant_name, r.city, d.name as delivery_boy,
           IFNULL(o.items, '') as items, o.total_amount as total_price, o.created_at,
           rev.review_id, rev.rating, rev.review_text
    FROM orders o
    LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
    LEFT JOIN ${deliveryTable} d ON o.delivery_id = d.${deliveryIdField}
    LEFT JOIN reviews rev ON rev.order_id = o.order_id AND rev.user_id = o.user_id
    WHERE o.user_id = ?
    ORDER BY o.order_id DESC
  `, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET RESTAURANT ORDERS (Owner)
app.get('/api/orders/restaurant/:id', (req, res) => {
  const { id } = req.params;
  db.query(`
    SELECT o.*, u.name as customer_name, u.email as customer_email, d.name as delivery_boy,
           IFNULL(o.items, '') as items, o.total_amount, o.created_at
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.user_id
    LEFT JOIN ${deliveryTable} d ON o.delivery_id = d.${deliveryIdField}
    WHERE o.restaurant_id = ?
    ORDER BY o.order_id DESC
  `, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// UPDATE ORDER STATUS
app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status required' });

  db.query('UPDATE orders SET status = ? WHERE order_id = ?', [status, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcast('order_update', { order_id: id, status });
    res.json({ success: true, status });
  });
});

// ASSIGN DELIVERY BOY
app.patch('/api/orders/:id/assign', (req, res) => {
  const { id } = req.params;
  const { delivery_id } = req.body;
  if (!delivery_id) return res.status(400).json({ error: 'Delivery ID required' });

  db.query('UPDATE orders SET delivery_id = ? WHERE order_id = ?', [delivery_id, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    broadcast('order_update', { order_id: id, delivery_id });
    res.json({ success: true, delivery_id });
  });
});

// ADD REVIEW FOR DELIVERED ORDER
app.post('/api/orders/:id/review', (req, res) => {
  const { id } = req.params;
  const { user_id, rating, review_text } = req.body;
  if (!user_id || !rating) return res.status(400).json({ error: 'User ID and rating are required' });
  if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be between 1 and 5' });

  db.query('SELECT * FROM orders WHERE order_id = ? AND user_id = ?', [id, user_id], (err, orders) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!orders.length) return res.status(404).json({ error: 'Order not found' });
    if (orders[0].status !== 'Delivered') return res.status(400).json({ error: 'Only delivered orders can be reviewed' });

    db.query('SELECT * FROM reviews WHERE order_id = ? AND user_id = ?', [id, user_id], (err2, existing) => {
      if (err2) return res.status(500).json({ error: err2.message });
      if (existing.length) return res.status(400).json({ error: 'Order already reviewed' });

      db.query('INSERT INTO reviews (user_id, order_id, rating, review_text) VALUES (?, ?, ?, ?)', [user_id, id, rating, review_text || ''], (err3, result) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.json({ success: true, review_id: result.insertId, rating, review_text });
      });
    });
  });
});

// GET DELIVERY BOY ORDERS
app.get('/api/orders/delivery/:id', (req, res) => {
  const { id } = req.params;
  dynamicDeliveryQuery(`
    SELECT o.*, u.name as customer_name, r.name as restaurant_name, a.city,
           d.name as delivery_boy
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.user_id
    LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
    LEFT JOIN ${deliveryTable} d ON o.delivery_id = d.${deliveryIdField}
    LEFT JOIN addresses a ON u.user_id = a.user_id
    WHERE o.delivery_id = ?
    ORDER BY o.order_id DESC
  `, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const data = results.map(row => ({ ...row, city: row.city || 'Unknown' }));
    res.json(data);
  });
});

// GET ADMIN DASHBOARD DATA
app.get('/api/admin/dashboard', (req, res) => {
  Promise.all([
    queryPromise('SELECT COUNT(*) as c FROM users'),
    queryPromise('SELECT COUNT(*) as c FROM restaurants'),
    queryPromise('SELECT COUNT(*) as c FROM orders'),
    queryPromise(`SELECT COUNT(*) as c FROM ${deliveryTable}`)
  ]).then(([users, rest, orders, delivery]) => {
    res.json({
      totalUsers: users[0].c,
      totalRestaurants: rest[0].c,
      totalOrders: orders[0].c,
      totalDelivery: delivery[0].c
    });
  }).catch(err => res.status(500).json({ error: err.message }));
});

// GET ALL USERS (Admin)
app.get('/api/admin/users', (req, res) => {
  db.query('SELECT * FROM users ORDER BY user_id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET ALL ORDERS (Admin)
app.get('/api/admin/orders', (req, res) => {
  dynamicDeliveryQuery(`
    SELECT o.*, u.name as customer_name, r.name as restaurant_name, a.city, d.name as delivery_boy
    FROM orders o 
    LEFT JOIN users u ON o.user_id = u.user_id 
    LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id 
    LEFT JOIN addresses a ON u.user_id = a.user_id
    LEFT JOIN ${deliveryTable} d ON o.delivery_id = d.${deliveryIdField}
    ORDER BY o.order_id DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const data = results.map(order => ({
      ...order,
      city: order.city || 'Unknown',
      total_price: order.total_amount
    }));
    res.json(data);
  });
});

// GET ALL DELIVERIES (Admin)
app.get('/api/admin/deliveries', (req, res) => {
  db.query(`
    SELECT d.*, o.order_id, u.name as user_name 
    FROM ${deliveryTable} d 
    LEFT JOIN orders o ON d.${deliveryIdField} = o.delivery_id 
    LEFT JOIN users u ON o.user_id = u.user_id 
    ORDER BY d.${deliveryIdField} DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const data = results.map(delivery => ({
      ...delivery,
      delivery_boy_id: delivery.delivery_id
    }));
    res.json(data);
  });
});

// GET ALL RESTAURANTS WITH MENU PREVIEW
app.get('/api/restaurants-with-menu', (req, res) => {
  db.query('SELECT * FROM restaurants ORDER BY name ASC', (err, rests) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rests.length) return res.json([]);
    const ids = rests.map(r => r.restaurant_id);
    db.query('SELECT * FROM menu_items WHERE restaurant_id IN (?) ORDER BY restaurant_id, name ASC', [ids], (err2, items) => {
      if (err2) return res.status(500).json({ error: err2.message });
      // Group menu items by restaurant_id
      const menuMap = {};
      items.forEach(it => {
        if (!menuMap[it.restaurant_id]) menuMap[it.restaurant_id] = [];
        if (menuMap[it.restaurant_id].length < 3) menuMap[it.restaurant_id].push(it);
      });
      // Attach preview to each restaurant
      const result = rests.map(r => ({ ...r, menu_preview: menuMap[r.restaurant_id] || [] }));
      res.json(result);
    });
  });
});

// ─────────────────────────────────────────────────────────────────
// ── HELPER FUNCTION ───────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────

function queryPromise(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, values, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// ─────────────────────────────────────────────────────────────────
// ── START SERVER ──────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────

const PORT = 3000;
ensureDatabaseSchema().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
  });
}).catch(err => {
  console.error('❌ Schema initialization failed:', err);
  process.exit(1);
});
