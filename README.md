# Tradix — Intelligent Stock Trading & Portfolio Analytics Platform

> **Trade smarter. Invest confidently.**  
> A full-stack MERN simulated stock trading, portfolio analytics, and financial education platform.

---

## 1. Overview & Problem Statement

Many beginners enter equity markets without understanding order execution mechanics, position sizing, diversification risk, or trade journaling—leading to costly real-money mistakes. **Tradix** provides a realistic, risk-free paper trading workspace starting with **₹1,00,000 in virtual capital**, paired with portfolio analytics, a stock screener, market heatmap, price alerts, a trade-linked journal, financial calculators, and an educational AI assistant.

### Project Objectives
- Practice simulated **Market** and **Limit** equity orders with realistic balance, margin-reservation, and share-ownership guardrails.
- Track **weighted-average purchase cost**, **realized vs. unrealized P&L**, **sector/stock allocation**, and **concentration risk (HHI)**.
- Explore NSE demo equities via a **Stock Screener**, **OHLC Candlestick Charts**, **Custom Watchlists**, and a **Market Cap Heatmap**.
- Build trading discipline using **Smart Price Alerts**, a **Personal Trading Journal**, **Financial Calculators**, and **Tradix AI** (with strict consent and educational disclaimers).

---

## 2. Core Features

- **Authentication & Virtual Wallet**: Passport + JWT authentication, salted PBKDF2 password hashing, strict cross-user data isolation, integer-paise monetary arithmetic (`1 INR = 100 paise`), and atomic one-time `₹1,00,000.00` virtual capital grant (`$setOnInsert`).
- **Atomic Paper Trading Engine**: BUY/SELL Market & Limit orders, pending margin/share reservation (`reservedPaise` / `reservedQty`), order cancellation, idempotency keys, concurrent `$expr` balance/share guards, and confirmed portfolio reset.
- **Advanced Portfolio Analytics**: Realized/unrealized P&L, daily returns, historical account snapshots, sector & stock breakdowns, best/worst performers, HHI concentration score, diversification insights, and NIFTY 50 demo benchmark comparison.
- **Market Explorer, Screener & Heatmap**: Cached deterministic Indian equity feed (`20` NSE stocks + `4` indices, clearly labeled `Demo Market Feed`), search/sector/trend/P/E filtering, sorting, pagination, OHLC candlestick charts (`7D`/`14D`/`30D`/`90D`), custom multi-watchlist CRUD, and accessible Market Cap heatmap.
- **Smart Price Alerts & Notification Center**: Above/below price target CRUD, 1-minute `node-cron` background evaluator, atomic duplicate-notification prevention, and TopBar read/unread notification center.
- **Personal Trading Journal & Calculators**: Trade-linked journal CRUD with strategy tags, win-rate calculation, and 5 interactive calculators (SIP, CAGR, Compound Interest, Brokerage Estimate, Trade P&L).
- **Tradix AI Assistant**: Backend-proxied educational assistant (supports Gemini/OpenAI via `AI_API_KEY` + deterministic Demo Educational Mode fallback), per-user sliding-window rate limiting, explicit portfolio consent gate, and clear separation between factual data and AI explanations.
- **Modern Dark/Light UI**: Centralized Tradix design tokens (`#0B1120`, `#111827`, `#10B981`, `#3B82F6`, `#F8FAFC`, `#EF4444`), Inter/Manrope typography, persistent dark/light theme preferences, responsive sidebar shell, skeleton loaders, and toast notifications.

---

## 3. Technology Stack

- **Frontend (Landing & Onboarding)**: React 19, React Router DOM 7, Axios, Bootstrap 5
- **Dashboard (Trading Terminal)**: React 18, React Router DOM 6, Chart.js 4 (`react-chartjs-2`), Material Icons, Axios
- **Backend API**: Node.js, Express 5, MongoDB & Mongoose 9, Passport (`passport-local-mongoose`), JSON Web Tokens (`jsonwebtoken`), `node-cron`, CORS, dotenv
- **Testing**: Node built-in test runner (`node:test`, `node:assert/strict`), React Testing Library & Jest

---

## 4. Architecture Overview

```text
Tradix/
├── backend/
│   ├── config/          # Environment & constants (integer paise initial balance)
│   ├── controllers/     # Auth, Wallet, Portfolio, Market, Watchlist, Alert, Journal, AI, Preferences
│   ├── jobs/            # node-cron background price alert evaluator
│   ├── middleware/      # JWT requireAuth, sliding-window rateLimit, NoSQL sanitizeInput
│   ├── model/           # Mongoose models
│   ├── routes/          # Modular Express REST routers
│   ├── schemas/         # Mongoose schemas & compound/partial unique indexes
│   ├── services/        # tradingEngine, analyticsService, marketDataService, walletService, alertService, aiService
│   ├── tests/           # Unit & API integration tests (node --test)
│   ├── utils/           # Integer-paise monetary helpers
│   ├── seed.js          # Idempotent demo user & sample portfolio seeder
│   └── index.js         # Express app setup & MongoDB startup
├── frontend/            # Public Tradix landing page, platform overview, pricing rules, signup/login
└── dashboard/           # Authenticated responsive trading & analytics terminal
```

---

## 5. Installation & Local Development Setup

### Prerequisites
- Node.js `v18+` (tested on `v26.15.0`) and `npm`
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
cd ../dashboard && npm install
```

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and fill in your values:
```env
PORT=3002
MONGO_URL=mongodb://localhost:27017/tradix
JWT_SECRET=replace_with_a_secure_random_secret
FRONTEND_URL=http://localhost:3000
DASHBOARD_URL=http://localhost:3001
AI_API_KEY=
AI_PROVIDER=gemini
AI_MODEL=
```
> Leave `AI_API_KEY` blank to run **Tradix AI** in deterministic Demo Educational Mode.

### 3. (Optional) Seed Demo Data
```bash
cd backend
npm run seed
```
This creates an idempotent local demo account:
- **Email**: `demo@tradix.in`
- **Password**: `Demo@1234` *(or `DEMO_USER_PASSWORD` if set)*

### 4. Run All Services Locally
Open three terminals:
```bash
# Terminal 1 — Backend API (http://localhost:3002)
cd backend && npm start

# Terminal 2 — Landing Page (http://localhost:3000)
cd frontend && npm start

# Terminal 3 — Trading Dashboard (http://localhost:3001)
cd dashboard && PORT=3001 npm start   # On Windows PowerShell: $env:PORT=3001; npm start
```

---

## 6. REST API Overview

| Group | Method & Path | Auth | Description |
|---|---|---|---|
| **Health** | `GET /health` | Public | Service & database status |
| **Auth** | `POST /api/auth/register` | Public | Register user, initialize ₹1,00,000 wallet, return JWT |
| **Auth** | `POST /api/auth/login` | Public | Authenticate user and return JWT + wallet |
| **Auth** | `GET /api/auth/me` | JWT | Current user profile & virtual wallet |
| **Preferences** | `GET / PUT /api/preferences` | JWT | Read/update theme, default order type, AI consent |
| **Wallet** | `GET /api/wallet` | JWT | Available, reserved, total balance & realized P&L |
| **Wallet** | `GET /api/wallet/transactions` | JWT | Paginated virtual ledger history |
| **Wallet** | `POST /api/wallet/reset` | JWT | Reset portfolio (`{ confirm: true }`) to ₹1,00,000 |
| **Market** | `GET /api/market/indices` | Public | Demo NIFTY 50, SENSEX, BANKNIFTY, NIFTYIT |
| **Market** | `GET /api/market/stocks` | Public | Screener search, sector, trend, P/E, sort & pagination |
| **Market** | `GET /api/market/heatmap` | Public | Sector-grouped market cap heatmap payload |
| **Market** | `GET /api/market/stocks/:symbol` | Public | Quote & fundamentals for a symbol |
| **Market** | `GET /api/market/stocks/:symbol/history` | Public | Deterministic OHLCV candles (`?days=30`) |
| **Trading** | `GET /api/holdings` | JWT | User holdings enriched with current demo LTP & P&L |
| **Trading** | `GET /api/portfolio/analytics` | JWT | Full analytics, HHI concentration, insights, benchmark |
| **Trading** | `GET / POST /api/orders` | JWT | List user orders / place atomic MARKET or LIMIT order |
| **Trading** | `POST /api/orders/:id/cancel` | JWT | Cancel `PENDING` limit order & release cash/shares |
| **Watchlists** | `GET / POST /api/watchlists` | JWT | List or create custom watchlists |
| **Watchlists** | `PUT / DELETE /api/watchlists/:id` | JWT | Rename or delete a watchlist |
| **Watchlists** | `POST / DELETE /api/watchlists/:id/stocks(/:symbol)` | JWT | Add or remove stocks |
| **Alerts** | `GET / POST / PUT / DELETE /api/alerts` | JWT | Manage price alerts (`ABOVE` / `BELOW`) |
| **Alerts** | `POST /api/alerts/evaluate` | JWT | Evaluate active alerts immediately |
| **Notifications** | `GET /api/notifications` | JWT | List notifications & unread count |
| **Notifications** | `PUT /api/notifications/:id/read` & `/read-all` | JWT | Mark one or all notifications as read |
| **Journal** | `GET / POST / PUT / DELETE /api/journal` | JWT | Trading journal CRUD, search/filter & win-rate summary |
| **Tradix AI** | `GET /api/ai/status` | JWT | Active AI mode (`live` / `demo`), consent & disclaimer |
| **Tradix AI** | `POST /api/ai/chat` | JWT + Rate Limit | Ask financial/portfolio questions |

---

## 7. Testing

### Backend Unit & API Tests
```bash
cd backend
npm test
```
Covers unauthorized `401` blocking, registration/login, one-time wallet initialization, cross-user isolation, NoSQL operator sanitization, invalid quantities, BUY/SELL & weighted average cost, realized P&L, insufficient balance/holdings, idempotency replay, concurrent BUY race safety, limit order reserve/cancel, watchlist management, price alert triggering & duplicate-notification prevention, trading journal CRUD & win rate, and AI consent/demo fallback.

### Dashboard Component Tests & Production Builds
```bash
cd dashboard
npm test -- --watchAll=false
npm run build

cd ../frontend
npm run build
```

---

## 8. Deployment Notes

1. **Database**: Provision a MongoDB Atlas cluster and whitelist deployment IPs.
2. **Backend**: Deploy `backend/` to Render, Railway, or Fly.io with `MONGO_URL`, a strong `JWT_SECRET`, `FRONTEND_URL`, and `DASHBOARD_URL` configured in environment variables.
3. **Frontend & Dashboard**: Deploy `frontend/` and `dashboard/` as static React builds on Vercel or Netlify, setting `REACT_APP_API_URL` (backend URL) and `REACT_APP_DASHBOARD_URL` (dashboard URL).

---

## 9. Known Limitations & Future Enhancements

- **Simulated Market Feed**: Quotes and historical candles come from a deterministic demo dataset (`20` NSE equities) rather than a paid real-time NSE/BSE tick feed.
- **In-App Notifications**: Alert notifications are delivered in-app (email SMTP dispatch is left as a future enhancement).
- **Future Enhancements**: Live WebSocket price streaming, automated limit-order matching cron job on live ticks, and strategy backtesting.

---

## 10. Attribution

Tradix originally began as a learning project inspired by the Apna College Zerodha clone reference repository (`https://github.com/apna-college/Zerodha`), and has since been redesigned and extended into an independent full-stack trading simulation and portfolio analytics platform.
