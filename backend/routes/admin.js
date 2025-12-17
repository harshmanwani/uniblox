const express = require('express');
const router = express.Router();
const { orders, discountCodes } = require('../store');
const store = require('../store');

function generateDiscountCode() {
  const words = ['SAVE', 'DEAL', 'OFFER', 'BONUS', 'GIFT'];
  return words[Math.floor(Math.random() * words.length)];
}

router.post('/discount', (req, res) => {
  const currentOrderCount = store.getOrderCounter();

  if (currentOrderCount === 0 || currentOrderCount % 2 !== 0) {
    return res.status(400).json({
      error: 'Discount not available yet',
      nextAvailableAt: currentOrderCount % 2 === 0 ? currentOrderCount + 2 : currentOrderCount + 1
    });
  }

  const existingUnused = Array.from(discountCodes.entries())
    .find(([code, data]) => !data.used);

  if (existingUnused) {
    return res.status(400).json({
      error: 'Unused discount code already exists',
      code: existingUnused[0]
    });
  }

  const code = generateDiscountCode();
  discountCodes.set(code, { used: false, generatedAt: new Date() });

  res.json({ code });
});

router.get('/stats', (req, res) => {
  const totalItems = orders.reduce((sum, order) => {
    return sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  const totalPurchaseAmount = orders.reduce((sum, order) => sum + order.total, 0);

  const totalDiscountAmount = orders.reduce((sum, order) => sum + (order.discount || 0), 0);

  const allDiscountCodes = Array.from(discountCodes.entries()).map(([code, data]) => ({
    code,
    used: data.used,
    generatedAt: data.generatedAt
  }));

  res.json({
    totalItems,
    totalPurchaseAmount,
    discountCodes: allDiscountCodes,
    totalDiscountAmount
  });
});

module.exports = router;
