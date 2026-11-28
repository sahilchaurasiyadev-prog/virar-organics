# Virar Organics - E-Commerce + Mini CRM (MERN + Razorpay)

## Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS + Axios + React Router
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Auth & Roles:** JWT (Roles: `customer`, `admin`, `sales_executive`)
- **Payments:** Razorpay Test Mode + Cash on Delivery (COD)

## Database Models (MongoDB)
1. **User:** `name`, `email`, `password` (hashed), `role` (`customer` | `admin` | `sales_executive`)
2. **Product:** `name`, `category`, `price`, `stock`, `description`, `imageUrl`
3. **Order:** `userId`, `items` (`[{ productId, name, price, quantity }]`), `totalAmount`, `address`, `paymentMethod` (`Razorpay` | `COD`), `paymentStatus` (`Pending` | `Paid`), `orderStatus` (`Pending` | `Paid` | `Shipped` | `Delivered` | `Cancelled`), `razorpayOrderId`, `razorpayPaymentId`
4. **Lead:** `name`, `phone`, `email`, `product` (string or ref), `quantity`, `message`, `status` (`New` | `Contacted` | `Converted` | `Lost`), `notes` (`[{ text, addedAt }]`), `followUpDate` (Date)

## Critical Business Logic (Must-Haves)
- **Role-Based Access Control (Backend Middleware):**
  - `admin`: Full access to Products, Orders, Leads, Dashboard.
  - `sales_executive`: Can ONLY access `/api/leads` (GET, PATCH). Strictly block `/api/products` (write) and `/api/orders` with `403 Forbidden`.
- **Problem 1 (Last Item Concurrency):**
  - Never check `if (product.stock >= qty)` in JS and save separately.
  - Use MongoDB's atomic `Product.findOneAndUpdate({ _id: item.productId, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } }, { new: true })`. If it returns `null`, roll back any previously deducted items in that order and return `400 Out of Stock`.
- **Problem 2 (Razorpay Webhook & Idempotency):**
  - Endpoint: `POST /api/webhooks/razorpay` (must use `express.raw({ type: 'application/json' })` before `express.json()`).
  - Verify `x-razorpay-signature` using `crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)`.
  - Idempotency: Check `if (order.paymentStatus === 'Paid') return res.status(200).json({ status: 'already_processed' })` before updating to prevent duplicate processing.
- **Order Cancellation:**
  - When Admin changes order status to `Cancelled`, atomically `$inc` the stock back for all items in that order.
