const express = require('express');
const router = express.Router();
const { carts, products } = require('../store');

router.post('/add', (req, res) => {
  const { sessionId, productId, quantity } = req.body;

  if (!sessionId || !productId || !quantity) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const product = products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (!carts.has(sessionId)) {
    carts.set(sessionId, []);
  }

  const cart = carts.get(sessionId);
  const existingItem = cart.find(item => item.productId === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ productId, quantity, price: product.price, name: product.name });
  }

  res.json({ cart });
});

router.get('/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const cart = carts.get(sessionId) || [];
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.json({ cart, total });
});

router.delete('/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  carts.delete(sessionId);
  res.json({ message: 'Cart cleared' });
});

module.exports = router;
