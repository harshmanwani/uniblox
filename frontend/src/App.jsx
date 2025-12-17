import { useState, useEffect } from 'react';

const API_URL = 'http://127.0.0.1:3000/api';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [discountCode, setDiscountCode] = useState('');
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const sessionId = useState(() => 'user-' + Date.now())[0];

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      setMessage('Failed to load products. Make sure backend is running.');
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/cart/${sessionId}`);
      const data = await res.json();
      setCart(data.cart);
      setCartTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    }
  };

  const addToCart = async (productId) => {
    try {
      await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, productId, quantity: 1 })
      });
      fetchCart();
      setAppliedDiscount(null); // Reset discount when cart changes
      setMessage('✓ Added to cart');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('Failed to add to cart');
    }
  };

  const applyDiscount = async () => {
    try {
      const res = await fetch(`${API_URL}/checkout/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, discountCode })
      });
      const data = await res.json();
      if (res.ok) {
        setAppliedDiscount(data);
        setMessage(`✓ Discount applied! You save $${data.discount.toFixed(2)}`);
      } else {
        setAppliedDiscount(null);
        setMessage('✗ ' + data.error);
      }
    } catch (err) {
      setMessage('✗ Failed to validate discount');
    }
  };

  const checkout = async () => {
    try {
      const res = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, discountCode: appliedDiscount ? discountCode : undefined })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`✓ Order placed! Total: $${data.order.total.toFixed(2)}`);
        setCart([]);
        setCartTotal(0);
        setDiscountCode('');
        setAppliedDiscount(null);
        if (isAdmin) {
          fetchStats();
        }
      } else {
        setMessage('✗ ' + data.error);
      }
    } catch (err) {
      setMessage('✗ Checkout failed');
    }
  };

  const generateDiscount = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/discount`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setMessage(`✓ Discount code: ${data.code}`);
        setDiscountCode(data.code);
        fetchStats();
      } else {
        let errorMsg = data.error;
        if (data.nextAvailableAt) {
          errorMsg += ` (Available after ${data.nextAvailableAt} orders)`;
        } else if (data.code) {
          errorMsg += ` - Use existing code: ${data.code}`;
        }
        setMessage('✗ ' + errorMsg);
      }
    } catch (err) {
      setMessage('✗ Failed to generate discount');
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchStats();
    }
  }, [isAdmin]);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-300">
          <h1 className="text-3xl font-bold">Ecommerce Store</h1>
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className={`px-4 py-2 ${isAdmin ? 'bg-black text-white' : 'bg-gray-200'}`}
          >
            {isAdmin ? 'Admin View' : 'Customer View'}
          </button>
        </div>

        {message && (
          <div className="mb-6 p-3 bg-gray-100">
            {message}
          </div>
        )}

        {isAdmin ? (
          <div className="mb-8 p-6 bg-gray-50 border border-gray-200 rounded">
            <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>
            <div className="flex gap-4 mb-6">
              <button
                onClick={generateDiscount}
                className="py-3 px-6 bg-black text-white font-bold hover:bg-gray-800 transition-colors"
              >
                Generate Discount Code
              </button>
              <button
                onClick={fetchStats}
                className="py-3 px-6 bg-white border border-gray-300 font-bold hover:bg-gray-50 transition-colors"
              >
                Refresh Stats
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="p-4 bg-white border border-gray-100 rounded shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Total Items Sold</p>
                <p className="text-3xl font-bold">{stats?.totalItems || 0}</p>
              </div>
              <div className="p-4 bg-white border border-gray-100 rounded shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                <p className="text-3xl font-bold">${stats?.totalPurchaseAmount.toFixed(2) || '0.00'}</p>
              </div>
              <div className="p-4 bg-white border border-gray-100 rounded shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Total Discounts</p>
                <p className="text-3xl font-bold">${stats?.totalDiscountAmount.toFixed(2) || '0.00'}</p>
              </div>
              <div className="p-4 bg-white border border-gray-100 rounded shadow-sm">
                <p className="text-sm text-gray-500 mb-1">Discount Codes</p>
                <p className="text-3xl font-bold">{stats?.discountCodes.length || 0}</p>
              </div>
            </div>

            {stats && stats.discountCodes.length > 0 && (
              <div className="bg-white p-6 border border-gray-100 rounded shadow-sm">
                <p className="font-bold text-lg mb-4">Generated Discount Codes</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="pb-2">Code</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Generated At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.discountCodes.map(d => (
                        <tr key={d.code} className="border-b border-gray-100 last:border-0">
                          <td className="py-2 font-mono font-bold">{d.code}</td>
                          <td className="py-2">
                            <span className={`px-2 py-1 rounded text-sm ${d.used ? 'bg-gray-100 text-gray-500' : 'bg-green-100 text-green-800'}`}>
                              {d.used ? 'Used' : 'Available'}
                            </span>
                          </td>
                          <td className="py-2 text-sm text-gray-500">
                            {new Date(d.generatedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold mb-4">Products</h2>
              {products.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded">
                  <p className="text-gray-500">Loading products...</p>
                  <p className="text-sm text-gray-400 mt-2">Make sure the backend is running on port 3000</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map(p => (
                    <div key={p.id} className="p-6 bg-white border border-gray-200 hover:shadow-md transition-shadow rounded">
                      <h3 className="font-bold text-xl mb-2">{p.name}</h3>
                      <p className="text-2xl font-bold mb-4 text-gray-800">${p.price}</p>
                      <button
                        onClick={() => addToCart(p.id)}
                        className="w-full bg-black text-white py-3 font-bold hover:bg-gray-800 transition-colors rounded"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="bg-gray-50 p-6 rounded border border-gray-200 sticky top-4">
                <h2 className="text-2xl font-bold mb-6">Shopping Cart</h2>
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item, i) => (
                      <div key={i} className="flex justify-between items-center bg-white p-3 rounded border border-gray-100">
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold">${item.price * item.quantity}</p>
                      </div>
                    ))}
                    <div className="pt-6 mt-6 border-t border-gray-300">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-3xl font-bold">${cartTotal.toFixed(2)}</span>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-semibold mb-2 text-gray-700">Discount Code</p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter code"
                            value={discountCode}
                            onChange={(e) => {
                              setDiscountCode(e.target.value);
                              setAppliedDiscount(null);
                            }}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-black transition-colors"
                          />
                          <button
                            onClick={applyDiscount}
                            disabled={!discountCode || cart.length === 0}
                            className="px-6 py-3 bg-gray-200 text-gray-800 font-bold rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Apply
                          </button>
                        </div>
                      </div>

                      {appliedDiscount && (
                        <div className="flex justify-between items-center mb-6 text-green-700 font-medium">
                          <span>Discount (10%):</span>
                          <span>-${appliedDiscount.discount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between items-center mb-6 pt-4 border-t border-gray-200">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-3xl font-bold">
                          ${appliedDiscount ? appliedDiscount.newTotal.toFixed(2) : cartTotal.toFixed(2)}
                        </span>
                      </div>

                      <button
                        onClick={checkout}
                        className="w-full bg-black text-white py-4 font-bold text-lg hover:bg-gray-800 transition-colors rounded"
                      >
                        Checkout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
