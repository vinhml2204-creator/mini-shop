# 🛒 Mini Shop — Full-Stack E-Commerce Platform

A modern full-stack e-commerce web application built with **TypeScript**, **React**, **Node.js (Express)**, **PostgreSQL**, and **Prisma ORM**. Designed with a decoupled client-server architecture, role-based access control (RBAC), and transactional inventory management to prevent over-selling.

🔗 **Live Demo:** [https://mini-shop-teal-eight.vercel.app/](https://mini-shop-teal-eight.vercel.app/)  
⚙️ **Backend API:** [https://mini-shop-pcp8.onrender.com/api/products](https://mini-shop-pcp8.onrender.com/api/products)

> *Note: The backend is hosted on Render's free tier, so the first request may take 30–50 seconds to wake up.*

---

## 🔑 Demo Account

You can register a new user account or log in with the pre-seeded **Admin** account to test the Admin Dashboard:

* **Email:** `admin@minishop.com`
* **Password:** `123456`

---

## ✨ Key Features

### Customer
* Browse products with real-time **search** and **category filtering**.
* Interactive **shopping cart drawer** (add, remove, adjust quantity with stock validation).
* **JWT Authentication** (Register / Login / Persistent session).
* Place orders and track personal **order history** and statuses.

### Admin Dashboard
* View **total revenue** (excluding cancelled orders) and **total order count**.
* **CRUD Product Management** (add new products, delete products, monitor live stock).
* **Order Management** (view customer order details and update status: `PENDING`, `PAID`, `SHIPPED`, `CANCELLED`).

### Technical Highlights
* **ACID Inventory Transaction (`prisma.$transaction`):** Order creation and stock deduction execute atomically. If any item in the cart has insufficient stock, the entire transaction rolls back automatically to prevent over-selling.
* **End-to-End Type Safety:** Strict TypeScript interfaces across both frontend and backend.
* **Role-Based Access Control (RBAC):** Express middleware (`authenticate` & `isAdmin`) protecting sensitive routes.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, TypeScript, JWT, Bcryptjs |
| **Database** | PostgreSQL (Neon.tech), Prisma ORM |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 📂 Project Structure

```text
mini-shop/
├── client/                 # React + TypeScript + Tailwind CSS (Vite)
│   ├── src/
│   │   ├── api/            # Axios instance with JWT interceptor
│   │   ├── components/     # AuthModal, CartDrawer, AdminPanel
│   │   ├── types/          # Shared TypeScript interfaces
│   │   └── App.tsx
│   └── package.json
└── server/                 # Express + TypeScript + Prisma API
    ├── prisma/             # schema.prisma & seed.ts
    ├── src/
    │   ├── controllers/    # Auth, Product, Order business logic
    │   ├── middlewares/    # JWT verification & Admin RBAC
    │   ├── routes/         # RESTful API routes
    │   ├── utils/          # Prisma Client singleton
    │   └── index.ts
    └── package.json
```

---

## 📡 API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user & get JWT |
| `GET` | `/api/products` | Public | Get all products (supports `?search=` & `?category=`) |
| `POST` | `/api/products` | Admin | Create a new product |
| `PUT` | `/api/products/:id` | Admin | Update product details |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |
| `POST` | `/api/orders` | User | Create an order (transactional stock deduction) |
| `GET` | `/api/orders/my-orders` | User | Get current user's order history |
| `GET` | `/api/orders` | Admin | Get all orders & total revenue |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status |

---

## 🚀 Local Setup

### 1. Clone the repository
```bash
git clone [https://github.com/vinhml2204-creator/mini-shop.git](https://github.com/vinhml2204-creator/mini-shop.git)
cd mini-shop
```

### 2. Setup Backend
```bash
cd server
npm install
```
Create a `server/.env` file:
```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_jwt_secret"
PORT=5000
```
Push schema, seed sample data, and start the server:
```bash
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

### 3. Setup Frontend
```bash
cd ../client
npm install
```
Create a `client/.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the development server:
```bash
npm run dev
```