const express = require('express');
const router = express.Router();
const { carts, orders, discountCodes } = require('../store');
const store = require('../store');

router.post('/', (req, res) => {
  const { sessionId, discountCode } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID required' });
  }

  const cart = carts.get(sessionId);
  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;
  let discountApplied = false;

  if (discountCode) {
    const discountData = discountCodes.get(discountCode);
    if (!discountData) {
      return res.status(400).json({ error: 'Invalid discount code' });
    }
    if (discountData.used) {
      return res.status(400).json({ error: 'Discount code already used' });
    }

    discount = total * 0.1;
    total -= discount;
    discountData.used = true;
    discountApplied = true;
  }

  const orderNumber = store.incrementOrderCounter();
  const order = {
    orderNumber,
    sessionId,
    items: cart,
    total,
    discount,
    discountCode: discountApplied ? discountCode : null,
    timestamp: new Date()
  };

  orders.push(order);
  carts.delete(sessionId);

  res.json({
    order,
    message: 'Order placed successfully'
  });
});

router.post('/validate', (req, res) => {
  const { sessionId, discountCode } = req.body;

  if (!sessionId || !discountCode) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const cart = carts.get(sessionId);
  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const discountData = discountCodes.get(discountCode);
  if (!discountData) {
    return res.status(400).json({ valid: false, error: 'Invalid discount code' });
  }
  if (discountData.used) {
    return res.status(400).json({ valid: false, error: 'Discount code already used' });
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = total * 0.1;

  res.json({
    valid: true,
    discount,
    newTotal: total - discount
  });
});

module.exports = router;
