const store = require('../store');

describe('Store', () => {
  beforeEach(() => {
    store.carts.clear();
    store.orders.length = 0;
    store.discountCodes.clear();
    store.orderCounter = 0;
  });

  test('should have 5 products', () => {
    expect(store.products).toHaveLength(5);
  });

  test('should increment order counter', () => {
    const first = store.incrementOrderCounter();
    const second = store.incrementOrderCounter();
    expect(first).toBe(1);
    expect(second).toBe(2);
  });

  test('should manage carts', () => {
    store.carts.set('session1', [{ productId: 1, quantity: 2 }]);
    expect(store.carts.get('session1')).toHaveLength(1);
  });
});
