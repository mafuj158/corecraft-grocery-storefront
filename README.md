# DhakaFresh

A mobile-first grocery storefront for Dhaka, built with Next.js and DummyJSON.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo login: `emilys` / `emilyspass`

Coupons: `WELCOME10`, `FLAT100`, `FREESHIP`

## Features

- Grocery search, cart and checkout
- Dhaka delivery slots, coupons, profile and order history
- BDT prices, stock checks and order validation
- Cached products and saved cart for slow or offline use

## Decisions & assumptions

- Convert at ৳120 per USD and round to whole taka for simple BDT prices.
- Apply coupons before the ৳500 minimum; reject coupons that drop the total below it.
- Free delivery starts above ৳1,500; exactly ৳1,500 still has a delivery fee.
- Slots use Dhaka time, start at least 2 hours ahead, end by 10 PM, and hold up to 5 orders.
- The server rechecks prices, stock, coupons and slots to avoid trusting stale client data.
- Local JSON/in-memory storage keeps the demo simple; production needs a database and real authentication.

## Screenshots

### Home
![Home page](./public/screenshot/home.png)

### Checkout
![Checkout page](./public/screenshot/checkout.png)

### Login
![Login page](./public/screenshot/login.png)

### My Orders
![My Orders page](./public/screenshot/orders.png)

## What I'd improve with more time

- Test and polish the responsive UI on more phones, tablets and desktop sizes.
- Simplify and organize components for easier reading and reuse.
- Add tests for checkout, coupons, stock, delivery slots and network failures.
- Integrate a Bangladesh payment gateway such as SSLCOMMERZ or bKash.
- Improve SEO.
