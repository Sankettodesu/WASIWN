const express = require('express');
const router = express.Router();
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

// ── MERCH ─────────────────────────────────────────────────────

// GET /api/merch — list with filters
router.get('/', (req, res) => {
  try {
    const { category, anime_id, search, sort = 'id', order = 'ASC' } = req.query;

    let query = `
      SELECT m.*, a.title as anime_title
      FROM merch m
      LEFT JOIN anime a ON m.anime_id = a.id
      WHERE 1=1
    `;
    const params = [];

    if (category) { query += ' AND m.category = ?'; params.push(category); }
    if (anime_id) { query += ' AND m.anime_id = ?'; params.push(parseInt(anime_id)); }
    if (search)   { query += ' AND m.name LIKE ?';  params.push(`%${search}%`); }

    const allowed = ['id', 'price', 'name'];
    const sortCol = allowed.includes(sort) ? `m.${sort}` : 'm.id';
    const sortDir = order === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY ${sortCol} ${sortDir}`;

    const items = db.prepare(query).all(...params);

    // Distinct categories for filter UI
    const categories = db.prepare('SELECT DISTINCT category FROM merch ORDER BY category').all().map(r => r.category);

    res.json({ merch: items, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch merch.' });
  }
});

// GET /api/merch/:id — single product
router.get('/:id', (req, res) => {
  try {
    const item = db.prepare(`
      SELECT m.*, a.title as anime_title, a.cover_image as anime_cover,
             c.name as character_name
      FROM merch m
      LEFT JOIN anime a ON m.anime_id = a.id
      LEFT JOIN characters c ON m.character_id = c.id
      WHERE m.id = ?
    `).get(req.params.id);

    if (!item) return res.status(404).json({ error: 'Product not found.' });

    // Related merch (same anime or category)
    const related = db.prepare(`
      SELECT * FROM merch
      WHERE id != ? AND (anime_id = ? OR category = ?)
      LIMIT 4
    `).all(item.id, item.anime_id, item.category);

    res.json({ item, related });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product.' });
  }
});

// ── CART ──────────────────────────────────────────────────────

// GET /api/merch/cart/items — user's cart
router.get('/cart/items', authMiddleware, (req, res) => {
  try {
    const items = db.prepare(`
      SELECT c.id as cart_id, c.quantity, m.id as merch_id,
             m.name, m.price, m.image, m.category, m.stock,
             a.title as anime_title
      FROM cart c
      JOIN merch m ON c.merch_id = m.id
      LEFT JOIN anime a ON m.anime_id = a.id
      WHERE c.user_id = ?
      ORDER BY c.id ASC
    `).all(req.user.id);

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);

    res.json({ items, total: Math.round(total * 100) / 100, count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cart.' });
  }
});

// POST /api/merch/cart — add item to cart
router.post('/cart', authMiddleware, (req, res) => {
  try {
    const { merch_id, quantity = 1 } = req.body;

    const product = db.prepare('SELECT * FROM merch WHERE id = ?').get(merch_id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    if (product.stock < 1) return res.status(400).json({ error: 'Out of stock.' });

    const existing = db.prepare('SELECT * FROM cart WHERE user_id = ? AND merch_id = ?').get(req.user.id, merch_id);

    if (existing) {
      const newQty = Math.min(existing.quantity + quantity, product.stock, 10);
      db.prepare('UPDATE cart SET quantity = ? WHERE id = ?').run(newQty, existing.id);
      return res.json({ message: 'Cart updated.', quantity: newQty });
    }

    db.prepare('INSERT INTO cart (user_id, merch_id, quantity) VALUES (?, ?, ?)').run(req.user.id, merch_id, Math.min(quantity, product.stock, 10));
    res.status(201).json({ message: 'Added to cart.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to cart.' });
  }
});

// PUT /api/merch/cart/:cart_id — update quantity
router.put('/cart/:cart_id', authMiddleware, (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1.' });
    }

    const cartItem = db.prepare('SELECT * FROM cart WHERE id = ? AND user_id = ?').get(req.params.cart_id, req.user.id);
    if (!cartItem) return res.status(404).json({ error: 'Cart item not found.' });

    const product = db.prepare('SELECT stock FROM merch WHERE id = ?').get(cartItem.merch_id);
    const safeQty = Math.min(quantity, product?.stock || 10, 10);

    db.prepare('UPDATE cart SET quantity = ? WHERE id = ?').run(safeQty, cartItem.id);
    res.json({ message: 'Quantity updated.', quantity: safeQty });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart.' });
  }
});

// DELETE /api/merch/cart/:cart_id — remove item
router.delete('/cart/:cart_id', authMiddleware, (req, res) => {
  try {
    const result = db.prepare('DELETE FROM cart WHERE id = ? AND user_id = ?').run(req.params.cart_id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Cart item not found.' });
    res.json({ message: 'Item removed from cart.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item.' });
  }
});

// DELETE /api/merch/cart — clear entire cart
router.delete('/cart', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM cart WHERE user_id = ?').run(req.user.id);
    res.json({ message: 'Cart cleared.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear cart.' });
  }
});

// POST /api/merch/checkout — place order
router.post('/checkout', authMiddleware, (req, res) => {
  try {
    const { shipping_name, shipping_address } = req.body;

    if (!shipping_name || !shipping_address) {
      return res.status(400).json({ error: 'Shipping name and address are required.' });
    }

    // Get cart items
    const cartItems = db.prepare(`
      SELECT c.quantity, m.id as merch_id, m.name, m.price, m.stock
      FROM cart c JOIN merch m ON c.merch_id = m.id
      WHERE c.user_id = ?
    `).all(req.user.id);

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    // Validate stock
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ error: `"${item.name}" is out of stock.` });
      }
    }

    const total = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Create order in a transaction
    const placeOrder = db.transaction(() => {
      // Insert order
      const orderResult = db.prepare(`
        INSERT INTO orders (user_id, items, total, status)
        VALUES (?, ?, ?, 'confirmed')
      `).run(
        req.user.id,
        JSON.stringify(cartItems.map(i => ({ merch_id: i.merch_id, name: i.name, price: i.price, quantity: i.quantity }))),
        Math.round(total * 100) / 100
      );

      // Decrement stock
      for (const item of cartItems) {
        db.prepare('UPDATE merch SET stock = stock - ? WHERE id = ?').run(item.quantity, item.merch_id);
      }

      // Clear cart
      db.prepare('DELETE FROM cart WHERE user_id = ?').run(req.user.id);

      return orderResult.lastInsertRowid;
    });

    const orderId = placeOrder();

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId,
      total: Math.round(total * 100) / 100,
      itemCount: cartItems.reduce((s, i) => s + i.quantity, 0),
      shipping: { name: shipping_name, address: shipping_address },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to place order.' });
  }
});

// GET /api/merch/orders/history — user's order history
router.get('/orders/history', authMiddleware, (req, res) => {
  try {
    const orders = db.prepare(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);

    const parsed = orders.map(o => ({ ...o, items: JSON.parse(o.items) }));
    res.json({ orders: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

module.exports = router;
