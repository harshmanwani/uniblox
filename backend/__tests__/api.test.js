const request = require('supertest');
const app = require('../server');
const store = require('../store');

describe('API Endpoints', () => {
  beforeEach(() => {
    store.carts.clear();
    store.orders.length = 0;
    store.discountCodes.clear();
    store.setOrderCounter(0);
  });

  describe('GET /api/products', () => {
    test('should return all products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveLength(5);
    });
  });

  describe('POST /api/cart/add', () => {
    test('should add item to cart', async () => {
      const res = await request(app)
        .post('/api/cart/add')
        .send({ sessionId: 'test1', productId: 1, quantity: 2 });

      expect(res.statusCode).toBe(200);
      expect(res.body.cart).toHaveLength(1);
      expect(res.body.cart[0].quantity).toBe(2);
    });

    test('should return error for invalid product', async () => {
      const res = await request(app)
        .post('/api/cart/add')
        .send({ sessionId: 'test1', productId: 999, quantity: 1 });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('POST /api/checkout', () => {
    test('should checkout successfully', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ sessionId: 'test1', productId: 1, quantity: 1 });

      const res = await request(app)
        .post('/api/checkout')
        .send({ sessionId: 'test1' });

      expect(res.statusCode).toBe(200);
      expect(res.body.order.orderNumber).toBe(1);
      expect(store.orders).toHaveLength(1);
    });

    test('should apply valid discount code', async () => {
      await request(app).post('/api/cart/add').send({ sessionId: 'test1', productId: 1, quantity: 1 });
      await request(app).post('/api/checkout').send({ sessionId: 'test1' });

      await request(app).post('/api/cart/add').send({ sessionId: 'test2', productId: 1, quantity: 1 });
      await request(app).post('/api/checkout').send({ sessionId: 'test2' });

      const discountRes = await request(app).post('/api/admin/discount');
      const code = discountRes.body.code;

      await request(app).post('/api/cart/add').send({ sessionId: 'test3', productId: 1, quantity: 1 });
      const checkoutRes = await request(app).post('/api/checkout').send({ sessionId: 'test3', discountCode: code });

      expect(checkoutRes.statusCode).toBe(200);
      expect(checkoutRes.body.order.discount).toBeGreaterThan(0);
    });

    test('should reject invalid discount code', async () => {
      await request(app).post('/api/cart/add').send({ sessionId: 'test1', productId: 1, quantity: 1 });
      const res = await request(app).post('/api/checkout').send({ sessionId: 'test1', discountCode: 'INVALID' });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/admin/discount', () => {
    test('should generate discount on 2nd order', async () => {
      await request(app).post('/api/cart/add').send({ sessionId: 'test1', productId: 1, quantity: 1 });
      await request(app).post('/api/checkout').send({ sessionId: 'test1' });

      await request(app).post('/api/cart/add').send({ sessionId: 'test2', productId: 1, quantity: 1 });
      await request(app).post('/api/checkout').send({ sessionId: 'test2' });

      const res = await request(app).post('/api/admin/discount');
      expect(res.statusCode).toBe(200);
      expect(res.body.code).toBeDefined();
    });

    test('should not generate discount on 1st order', async () => {
      await request(app).post('/api/cart/add').send({ sessionId: 'test1', productId: 1, quantity: 1 });
      await request(app).post('/api/checkout').send({ sessionId: 'test1' });

      const res = await request(app).post('/api/admin/discount');
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/admin/stats', () => {
    test('should return correct stats', async () => {
      await request(app).post('/api/cart/add').send({ sessionId: 'test1', productId: 1, quantity: 2 });
      await request(app).post('/api/checkout').send({ sessionId: 'test1' });

      const res = await request(app).get('/api/admin/stats');
      expect(res.statusCode).toBe(200);
      expect(res.body.totalItems).toBe(2);
      expect(res.body.totalPurchaseAmount).toBeGreaterThan(0);
    });
  });
});
