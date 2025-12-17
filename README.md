# Ecommerce Store

A simple ecommerce store with cart functionality, checkout, and discount codes.

## Features

- Product listing
- Add items to cart
- Checkout with discount code support
- Every 2nd order qualifies for discount code generation
- Admin APIs for discount generation and stats

## Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

Server runs on `http://localhost:3000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Testing

```bash
cd backend
npm test
```

## API Endpoints

### Cart APIs
- `POST /api/cart/add` - Add item to cart
- `GET /api/cart/:sessionId` - Get cart contents
- `DELETE /api/cart/:sessionId` - Clear cart

### Checkout
- `POST /api/checkout` - Place order (optionally with discount code)

### Admin
- `POST /api/admin/discount` - Generate discount code (available after every 2nd order)
- `GET /api/admin/stats` - View purchase stats and discount codes

### Products
- `GET /api/products` - Get all products

## How It Works

1. Browse products and add items to cart
2. Checkout to place an order
3. After every 2nd order, admin can generate a 10% discount code
4. Discount codes can be used once on any future order
5. View admin stats to see total purchases and discount usage
