const products = [
  { id: 1, name: 'Laptop', price: 999 },
  { id: 2, name: 'Mouse', price: 25 },
  { id: 3, name: 'Keyboard', price: 75 },
  { id: 4, name: 'Monitor', price: 299 },
  { id: 5, name: 'Headphones', price: 150 }
];

const carts = new Map();
const orders = [];
const discountCodes = new Map();
let orderCounter = 0;

module.exports = {
  products,
  carts,
  orders,
  discountCodes,
  incrementOrderCounter: () => ++orderCounter,
  getOrderCounter: () => orderCounter,
  setOrderCounter: (value) => { orderCounter = value; }
};
