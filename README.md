# 💰 Expense Tracker — Full Stack MERN Application

A production-ready expense and income tracking application built with **React, Node.js, Express, and MongoDB**. Includes JWT authentication, full CRUD for transactions, MongoDB aggregation-powered analytics, and interactive charts.

---

## ✨ Features

- **Secure Authentication** — JWT-based register/login with bcrypt password hashing
- **Dashboard** — total income, expenses, balance, and savings at a glance, plus recent transactions
- **Income & Expense Management** — full CRUD with category tagging, notes, and dates
- **Unified Transactions View** — search by title, filter by type/category, sort by date or amount, paginated results
- **Analytics** — MongoDB aggregation pipelines power monthly summaries, yearly summaries, and category breakdowns
- **Charts** — pie chart (expense distribution), doughnut chart (category analysis), bar chart (monthly income vs. expense), line chart (income/expense/savings trend)
- **Production-Ready Backend** — centralized error handling, request validation, rate limiting, security headers, standardized API responses, MongoDB indexing
- **Responsive UI** — mobile-friendly dark-themed interface built with Tailwind CSS

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, Tailwind CSS, Recharts, react-hot-toast, lucide-react |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT + bcrypt |
| Validation | express-validator |
| Security | helmet, express-rate-limit, cors |

---

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # register, login, profile
│   │   ├── transactionController.js  # CRUD for income/expense
│   │   └── analyticsController.js    # aggregation pipelines
│   ├── middleware/
│   │   ├── auth.js                # JWT verification
│   │   ├── errorHandler.js        # centralized error handling
│   │   └── validate.js            # express-validator wrapper
│   ├── models/
│   │   ├── User.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   └── analytics.js
│   ├── utils/
│   │   ├── apiResponse.js         # standardized API responses
│   │   └── jwt.js
│   ├── validations/
│   │   ├── authValidation.js
│   │   └── transactionValidation.js
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── layout/MainLayout.jsx
        │   ├── transactions/TransactionForm.jsx
        │   └── ui/index.jsx       # Button, Card, Modal, Input, etc.
        ├── context/
        │   └── AuthContext.js
        ├── hooks/
        │   ├── useTransactions.js
        │   └── useAnalytics.js
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── Income.jsx
        │   ├── Expense.jsx
        │   ├── Transactions.jsx
        │   └── Analytics.jsx
        ├── routes/
        │   └── ProtectedRoute.jsx
        ├── services/
        │   └── api.js              # Axios instance + API calls
        ├── utils/
        │   └── formatters.js
        ├── App.js
        ├── index.js
        └── index.css
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+ and npm
- A MongoDB database — either a local install or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables

**Backend** — copy `.env.example` to `.env` and fill in your values:

```bash
cd backend
cp .env.example .env
```

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/expense-tracker?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**Frontend** — copy `.env.example` to `.env`:

```bash
cd frontend
cp .env.example .env
```

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run the app

```bash
# Terminal 1 — backend (with auto-reload)
cd backend
npx nodemon server.js
# or: node server.js

# Terminal 2 — frontend
cd frontend
npm start
```

The backend runs on `http://localhost:5000` and the frontend on `http://localhost:3000`.

### 4. Try it out

Open `http://localhost:3000`, register a new account, and start adding income and expense entries. The dashboard and analytics charts populate automatically as you add data.

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/auth/profile` | Private | Get current user's profile |
| PUT | `/auth/profile` | Private | Update current user's name |

### Transactions (Income & Expense)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/transactions` | Private | Create a transaction (`type: 'income'` or `'expense'`) |
| GET | `/transactions` | Private | List transactions — supports `type`, `category`, `search`, `startDate`, `endDate`, `sortBy`, `sortOrder`, `page`, `limit` |
| GET | `/transactions/:id` | Private | Get a single transaction |
| PUT | `/transactions/:id` | Private | Update a transaction |
| DELETE | `/transactions/:id` | Private | Delete a transaction |

**Valid expense categories:** Food, Travel, Shopping, Entertainment, Bills, Education, Health, Others
**Valid income categories:** Salary, Freelance, Business, Investment, Gift, Others

### Analytics

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/analytics/dashboard` | Private | Total income, expenses, balance, savings, and 5 most recent transactions |
| GET | `/analytics/monthly?year=2026` | Private | Monthly income/expense/savings breakdown for a given year |
| GET | `/analytics/yearly` | Private | Yearly income/expense/savings totals across all years |
| GET | `/analytics/categories?type=expense&year=2026` | Private | Category-wise totals and percentage contribution |

### Example response shape

```json
{
  "success": true,
  "message": "Transaction created",
  "data": {
    "transaction": {
      "_id": "65f1...",
      "title": "Monthly Salary",
      "amount": 50000,
      "type": "income",
      "category": "Salary",
      "date": "2026-01-15T00:00:00.000Z",
      "notes": ""
    }
  }
}
```

---

## 🧮 How the Aggregation Pipelines Work

The analytics endpoints use MongoDB's aggregation framework rather than pulling raw documents and computing totals in JavaScript — this keeps the heavy lifting on the database and scales much better as transaction history grows.

- **Monthly summary** groups by `$year` and `$month` extracted from the `date` field, then pivots income vs. expense totals per month using `$cond`.
- **Yearly summary** follows the same pattern, grouping only by `$year`.
- **Category analysis** groups by `category`, computes each category's total, then a second `$group`/`$unwind` stage calculates each category's percentage share of the grand total.

---

## 🌐 Deployment Guide

### Database — MongoDB Atlas

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a user with a strong password.
3. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) for simplicity, or restrict to your hosting provider's IPs.
4. Copy the connection string from **Connect → Drivers** and use it as `MONGODB_URI`.

### Backend — Render

1. Push the `backend/` folder to a GitHub repository (or push the whole monorepo and set the root directory).
2. On [render.com](https://render.com), create a new **Web Service** and connect your repo.
3. Configure:
   - **Root Directory:** `backend` (if using a monorepo)
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add environment variables in the Render dashboard: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `NODE_ENV=production`, `CLIENT_URL` (your deployed frontend URL).
5. Deploy. Render gives you a URL like `https://your-app.onrender.com`.

### Frontend — Vercel

1. Push the `frontend/` folder to GitHub (same repo or separate).
2. On [vercel.com](https://vercel.com), import the project.
3. Configure:
   - **Root Directory:** `frontend` (if using a monorepo)
   - **Framework Preset:** Create React App
4. Add environment variable: `REACT_APP_API_URL=https://your-app.onrender.com/api`
5. Deploy. Vercel gives you a URL like `https://your-app.vercel.app`.
6. Go back to Render and update `CLIENT_URL` to this Vercel URL so CORS allows requests from your live frontend.

---

## 🔒 Security Notes

- Passwords are hashed with bcrypt (12 salt rounds) and never stored or returned in plaintext.
- JWTs expire after 7 days by default (configurable via `JWT_EXPIRE`).
- All transaction routes are scoped to the authenticated user — one user can never read, edit, or delete another user's data.
- `helmet` sets secure HTTP headers; `express-rate-limit` throttles requests per IP; `cors` restricts which origins can call the API.
- Validation runs on every write endpoint via `express-validator`, rejecting malformed input before it reaches the database.

---

## 📄 License

This project is provided as-is for educational and portfolio use.
