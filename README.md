# Virar Organics

## Project overview

Virar Organics is an organic-food storefront with customer ordering, Razorpay/Cash on Delivery payments, and a lightweight lead-management CRM. The project is split into an Express/Mongoose API and a React storefront with role-aware staff workspace.

### Submission links and test credentials

Fill these in with the deployed URLs and credentials before submission. Never publish production secrets.

| Item | Value |
|---|---|
| Live Storefront URL | `https://virarorganics.vercel.app/` |
| Live Admin URL | `https://virarorganics.vercel.app/` |
| Admin test credentials | `admin@virarorganics.com / Admin@123` |
| Sales Executive test credentials | `sales@virarorganics.com / Sales@123` |
| Customer test credentials | `customer@virarorganics.com / Customer@123` |

### Included functionality

- Product listing, search, category filtering, product details, and persistent cart.
- Customer sign-up/sign-in, order checkout, order history, and Razorpay payment initiation.
- Admin management for dashboard stats, products, orders, and leads.
- Sales Executive access to the Leads CRM only.
- Public bulk-order enquiry form.
- Atomic stock reservations and Razorpay webhook signature verification/idempotency.

## Tech stack

- **MongoDB + Mongoose** for persistence and schema validation.
- **Node.js + Express** for the REST API.
- **React + Vite + React Router** for the storefront and staff workspace.
- **Tailwind CSS** with supplemental responsive CSS for the organic-brand UI.
- **Axios** for API requests; the shared client attaches the bearer token from `localStorage`.
- **JWT RBAC** for authentication and server-side role authorization (`customer`, `admin`, and `sales_executive`).
- **Razorpay Test Mode** for online payments; Cash on Delivery is also available.

## Database schema design

Mongoose creates the `users`, `products`, `orders`, and `leads` collections. ObjectId references connect orders to their customer and products; order items also store a snapshot of the product name and price at purchase time.

### `User`

| Field | Type | Constraints / behavior |
|---|---|---|
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, trimmed, lowercased |
| `password` | String | Required, minimum 8 characters, excluded from query results by default; bcrypt-hashed before save |
| `role` | String | Enum: `customer`, `admin`, `sales_executive`; defaults to `customer` |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

### `Product`

| Field | Type | Constraints / behavior |
|---|---|---|
| `name` | String | Required, trimmed |
| `category` | String | Required, trimmed |
| `price` | Number | Required, minimum 0; INR |
| `stock` | Number | Required, integer, minimum 0 |
| `description` | String | Required, trimmed |
| `imageUrl` | String | Optional; defaults to an empty string |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

### `Order`

| Field | Type | Constraints / behavior |
|---|---|---|
| `userId` | ObjectId → `User` | Required customer reference |
| `items` | Array of subdocuments | At least one item; each has `productId` (ObjectId → `Product`), `name` (String), `price` (Number, minimum 0), and `quantity` (positive integer) |
| `totalAmount` | Number | Required, minimum 0; total in INR |
| `address` | Embedded object | Required `fullName`, `phone`, `street`, `city`, and `pincode` strings |
| `paymentMethod` | String | `Razorpay` or `COD` |
| `paymentStatus` | String | `Pending` or `Paid`; defaults to `Pending` |
| `orderStatus` | String | `Pending`, `Paid`, `Shipped`, `Delivered`, or `Cancelled`; defaults to `Pending` |
| `razorpayOrderId` | String | Optional; defaults to `null` |
| `razorpayPaymentId` | String | Optional; defaults to `null` |
| `createdAt` | Date | Defaults to the current date; the order schema does not enable automatic `updatedAt` |

### `Lead`

| Field | Type | Constraints / behavior |
|---|---|---|
| `name` | String | Required, trimmed |
| `phone` | String | Required, trimmed |
| `email` | String | Optional, trimmed and lowercased; defaults to an empty string |
| `product` | String | Required requested product name |
| `quantity` | Number | Optional, minimum 1 |
| `message` | String | Optional, trimmed; defaults to an empty string |
| `status` | String | `New`, `Contacted`, `Converted`, or `Lost`; defaults to `New` |
| `notes` | Array of embedded objects | Each note has required `text` (String) and `addedAt` (Date, defaults to now); defaults to an empty array |
| `followUpDate` | Date | Optional; defaults to `null` |
| `createdAt` | Date | Defaults to the current date; the lead schema does not enable automatic `updatedAt` |

## Local setup and seeding

### Prerequisites

- Node.js 20+ and npm.
- A MongoDB instance, local or hosted.
- Razorpay Test Mode keys if testing online checkout or webhooks. COD and the rest of the application can be used without Razorpay keys.

### 1. Configure the backend

In PowerShell from the project root:

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGO_URI` and a private, sufficiently long `JWT_SECRET`. Set `FRONTEND_URL` to the exact deployed storefront origin in production (for example, `https://your-store.vercel.app`). For local development, use `http://localhost:5173`. Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` when using Razorpay.

Install dependencies and seed the database:

```powershell
npm install
node seed.js
```

> **Warning:** `node seed.js` clears all existing `User`, `Product`, `Lead`, and `Order` documents before inserting demo data. Run it only against a disposable development/test database.

Start the API:

```powershell
npm run dev
```

The API listens on `http://localhost:5000` by default. `npm start` runs the production entry point (`node server.js`).

### 2. Configure and run the frontend

Open another terminal at the project root:

```powershell
cd frontend
Copy-Item .env.example .env
```

Edit `frontend/.env` if needed:

```dotenv
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

For Razorpay checkout, set `VITE_RAZORPAY_KEY_ID` to the same Razorpay Test Mode key ID configured as `RAZORPAY_KEY_ID` in the backend. Then install dependencies and start Vite:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. To create the production bundle, run `npm run build` in `frontend/`.

### Seeded local demo accounts

The seed script creates the following development-only users:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@virarorganics.com` | `Admin@123` |
| Sales Executive | `sales@virarorganics.com` | `Sales@123` |
| Customer | `customer@virarorganics.com` | `Customer@123` |

Change or remove these demo credentials before using any shared or production environment.

## API access and role boundaries

- Public storefront requests can list and view products. Admin-only product writes use `POST`, `PUT`, and `DELETE /api/products`.
- Customers authenticate through `/api/auth/register` and `/api/auth/login`; protected requests send `Authorization: Bearer <token>`.
- Customers place orders and list only their own orders. Admins can view all orders, update order status, and access `/api/dashboard/stats`.
- Admins and Sales Executives can view and update `/api/leads`. A Sales Executive has no dashboard, product-write, or order access.
- The bulk enquiry form submits publicly to `POST /api/leads`.

## Solution to Problem 1 — Concurrency / last item in stock

Order creation does not read stock into JavaScript and then save a stale value. For each requested item, it performs the stock reservation as one MongoDB operation:

```js
Product.findOneAndUpdate(
  { _id: item.productId, stock: { $gte: item.quantity } },
  { $inc: { stock: -item.quantity } },
  { new: true }
)
```

The filter and decrement are evaluated atomically by MongoDB. If two customers request the last unit concurrently, only the operation that first matches `stock: { $gte: 1 }` can decrement it; after that update the stock is zero, so the competing operation no longer matches and receives an out-of-stock response.

For a multi-item order, successfully reserved items are tracked as the loop proceeds. If a later item cannot be reserved, the API increments the stock back for the already reserved items before returning HTTP 400. If a later order-creation step fails, the same reservations are restored as a best-effort rollback.

## Solution to Problem 2 — Payment completed, browser closed

The browser is not the final authority for a Razorpay payment. Razorpay sends `payment.captured` or `order.paid` to `POST /api/webhooks/razorpay`. In `backend/server.js`, this route receives `express.raw({ type: 'application/json' })` before the general `express.json()` middleware so the signature is calculated against the exact request bytes.

The webhook controller computes an HMAC SHA-256 digest using `RAZORPAY_WEBHOOK_SECRET` and compares it safely with the `x-razorpay-signature` header. Only a valid signature is processed. The event’s Razorpay order ID is used to find the stored order.

Before marking an order paid, the handler checks whether its `paymentStatus` is already `Paid` and returns `already_processed` for a duplicate. The update also filters for an order whose payment status is not already paid. This conditional update makes retries—including concurrent duplicate deliveries—idempotent: the first successful delivery sets `paymentStatus` and `orderStatus` to `Paid` and stores `razorpayPaymentId`; later deliveries do not perform the update again. As a result, server-side payment status is updated even if the customer closes the checkout browser before returning to the site.

## Assumptions

- All product prices, order totals, and Razorpay charges are denominated in INR; Razorpay receives amounts in paise.
- Inventory is shared across a single warehouse. Reservations decrement stock when an order is created; a cancellation restores each item’s quantity.
- Razorpay integration is intended for Test Mode unless production credentials and webhook configuration are deliberately supplied.
- The frontend and backend are deployed separately. Set backend `FRONTEND_URL` to the storefront origin; when unset, the API permits wildcard origins for development convenience.
- `frontend/vercel.json` rewrites frontend paths to `index.html` so React Router routes such as `/admin` and `/my-orders` work when directly opened or refreshed.
