# Tradix — Living Technical, Architecture & Interview Documentation

> This document is updated after every milestone and meaningful change in Tradix. It tracks implemented features, file changes, database & API architecture, edge cases, security decisions, interview Q&As, and remaining milestones.

---

## 1. Implementation Progress Checklist

- [x] **Phase 1: Baseline Audit & Stability** *(Committed locally: `39cd468`)*
  - [x] Audit `backend`, `frontend`, and `dashboard` directories
  - [x] Fix `HoldingsModel` import, `mongoose.connect` async startup, and order input validation
  - [x] Add `GET /health`, centralized 404/error middleware, and `backend/.env.example`
  - [x] Fix `Watchlist.js` up-arrow styling, unused imports, and `BuyActionWindow.js` validation/async state
- [x] **Phase 2: Authentication, Virtual Wallet & User-Scoped Core** *(Ready for commit)*
  - [x] Modularize backend (`config/`, `middleware/`, `controllers/`, `routes/`, `services/`, `utils/`)
  - [x] Implement JWT issuance (`signAuthToken`) and `requireAuth` Bearer middleware
  - [x] Implement `WalletModel` & `TransactionModel` with integer-paise monetary helpers (`toPaise` / `toRupees`)
  - [x] Guarantee one-time ₹1,00,000 (`10000000` paise) virtual wallet initialization via atomic `$setOnInsert`
  - [x] Scope `Holdings`, `Orders`, and `Positions` schemas/endpoints to `req.user.id`
  - [x] Wire `apiClient` Bearer interceptor, `AuthContext`, `AuthGate`, `Menu` logout, `Summary`, and `Funds` wallet ledger in `dashboard`, plus JWT handoff in `frontend/Signup.js`
- [ ] **Phase 3: UI/UX Redesign, Tradix Landing Page & Dark/Light Mode**
- [ ] **Phase 4: Paper Trading Engine & Portfolio Analytics**
- [ ] **Phase 5: Market Data Service, Stock Screener, Watchlists & Heatmap**
- [ ] **Phase 6: Price Alerts, Notifications, Trading Journal & Financial Calculators**
- [ ] **Phase 7: Tradix AI Assistant**
- [ ] **Phase 8: Automated Testing Suite, Security Audit & Final Documentation (`README.md`)**

---

## 2. Milestone-by-Milestone Technical & Interview Log

### Milestone 1 — Baseline Audit & Stability Fixes (`39cd468`)

1. **What was implemented**:
   - Added `GET /health` endpoint, awaited `mongoose.connect()` on startup, centralized 404/error middleware, server-side `/newOrder` validation, and `backend/.env.example`.
   - Fixed `Watchlist.js` up-arrow CSS class (`"down"` → `"up"`), removed unused imports in `Holdings.js` & `Watchlist.js`, and added numeric validation + loading/error state in `BuyActionWindow.js`.
2. **Why it was required**:
   - Unawaited DB saves (`newOrder.save()`) and unawaited DB connections can silently drop orders or accept traffic before MongoDB is ready.
   - Client forms lacked input validation and proper `<button>` semantics.
3. **How it works internally**:
   - `startServer()` connects to MongoDB before calling `app.listen(PORT)`.
   - Route handlers wrap async DB queries in `try/catch` and pass unexpected failures to Express `(err, req, res, next)`.
4. **Files created/modified**:
   - Created: `backend/.env.example`
   - Modified: `backend/index.js`, `dashboard/src/components/BuyActionWindow.js`, `dashboard/src/components/Holdings.js`, `dashboard/src/components/Watchlist.js`
5. **Frontend ↔ Backend communication**: `BuyActionWindow.js` awaits the Axios `POST` call and shows server validation errors inline instead of closing blindly.
6. **MongoDB storage/retrieval**: Uses Mongoose `OrdersModel`, `HoldingsModel`, and `PositionsModel`.
7. **Key technical decisions**: Replaced `<Link>` action triggers with `<button type="button">` for accessibility and semantic HTML.
8. **Edge cases handled**: Non-numeric/zero quantities, negative prices, invalid order modes (`BUY`/`SELL` only), missing `MONGO_URL`, unknown routes (`404`).
9. **Security considerations**: Introduced `.env.example` with placeholders only; enforced server-side type/range validation.
10. **Interview Q&A**:
    - *Q: Why await `mongoose.connect()` before `app.listen()`?* → Prevents the server from accepting HTTP requests before the database is ready.
    - *Q: Why validate inputs on the backend if React already validates them?* → Client validation is only UX and can be bypassed via `curl`/Postman; backend validation is the security boundary.
    - *Q: How does Express centralized error middleware work?* → A 4-argument `(err, req, res, next)` handler catches errors passed via `next(err)` in one place.

---

### Milestone 2 — JWT Authentication, Virtual Wallet (₹1,00,000) & User-Scoped Core

1. **What was implemented**:
   - Modularized backend architecture (`config/`, `middleware/`, `controllers/`, `routes/`, `services/`, `utils/`).
   - JWT authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) + `requireAuth` Bearer middleware.
   - `WalletModel` & `TransactionModel` storing balances in integer paise (`10000000` paise = ₹1,00,000.00), initialized **exactly once** per user.
   - User-scoped `HoldingsSchema`, `OrdersSchema`, `PositionsSchema`, and protected `/api/holdings`, `/api/orders`, `/api/positions`, `/api/wallet`, `/api/wallet/transactions` endpoints.
   - Dashboard Axios interceptor (`apiClient`), `AuthContext`, `AuthGate` login/signup screen, `Menu` dynamic profile & logout, live wallet metrics in `Summary.js` & `Funds.js`, and cross-port JWT handoff from `frontend/Signup.js`.
2. **Why it was required**:
   - Previously all endpoints were public and global (no user isolation), and there was no virtual wallet or ledger for paper trading.
   - Because `frontend` (`:3000`) and `dashboard` (`:3001`) run on separate origins, `localStorage` is not shared between them.
3. **How it works internally**:
   - `UsersModel` (`passport-local-mongoose`) handles salted PBKDF2 password hashing and verification.
   - On register/login, `signAuthToken(user)` issues a 7-day JWT with `sub: user._id`.
   - `requireAuth` parses `Authorization: Bearer <token>`, verifies it with `JWT_SECRET`, and sets `req.user = { id, email, name }`.
   - `ensureWalletInitialized(userId)` uses `WalletModel.findOneAndUpdate({ userId }, { $setOnInsert: { ... } }, { upsert: true, new: true, includeResultMetadata: true })`. Only when `updatedExisting === false` does it create the `INITIAL_GRANT` transaction.
   - `Signup.js` passes `#token=<jwt>` in the dashboard URL hash; `AuthContext` extracts it, saves to `localStorage`, and immediately clears the hash via `window.history.replaceState`.
4. **Files created/modified**:
   - Created: `backend/config/env.js`, `backend/utils/money.js`, `backend/middleware/auth.js`, `backend/schemas/WalletSchema.js`, `backend/model/WalletModel.js`, `backend/schemas/TransactionSchema.js`, `backend/model/TransactionModel.js`, `backend/services/walletService.js`, `backend/controllers/authController.js`, `backend/controllers/walletController.js`, `backend/controllers/portfolioController.js`, `backend/routes/authRoutes.js`, `backend/routes/walletRoutes.js`, `backend/routes/portfolioRoutes.js`, `dashboard/src/api/client.js`, `dashboard/src/context/AuthContext.js`, `dashboard/src/components/AuthGate.js`
   - Modified: `backend/index.js`, `backend/package.json`, `backend/package-lock.json`, `backend/schemas/HoldingsSchema.js`, `backend/schemas/OrdersSchema.js`, `backend/schemas/PositionsSchema.js`, `frontend/src/landing_page/signup/Signup.js`, `dashboard/src/index.js`, `dashboard/src/components/Home.js`, `dashboard/src/components/Menu.js`, `dashboard/src/components/Summary.js`, `dashboard/src/components/Funds.js`, `dashboard/src/components/Holdings.js`, `dashboard/src/components/Orders.js`, `dashboard/src/components/Positions.js`, `dashboard/src/components/BuyActionWindow.js`
5. **Frontend ↔ Backend communication**:
   - `dashboard/src/api/client.js` injects `Authorization: Bearer <token>` on every outgoing request and dispatches `tradix:unauthorized` on `401` responses to reset auth state cleanly.
6. **MongoDB storage/retrieval**:
   - `WalletModel`: unique index on `userId`.
   - `HoldingsSchema`: compound unique index `{ userId: 1, name: 1 }`.
   - `OrdersSchema`: compound partial unique index `{ userId: 1, idempotencyKey: 1 }`.
   - `TransactionSchema`: index `{ userId: 1, createdAt: -1 }` for fast paginated ledger queries.
7. **Key technical decisions**:
   - **Integer paise** avoids IEEE-754 floating-point rounding bugs (`0.1 + 0.2 !== 0.3`).
   - **URL fragment `#token=`** avoids exposing JWTs in HTTP query strings/server logs during local cross-port handoff.
   - **Kept legacy route aliases** (`/register`, `/login`, `/allHoldings`, `/allOrders`, `/allPositions`, `/newOrder`) protected by `requireAuth` for smooth migration.
8. **Edge cases handled**:
   - Concurrent wallet initialization (`$setOnInsert`), duplicate email registration (`409 Conflict`), short passwords (`< 6` chars → `400`), missing/expired JWTs (`401`), missing `JWT_SECRET` in dev vs production.
9. **Security considerations**:
   - Never trusts client-supplied `userId`; always uses `req.user.id` from verified JWT (prevents IDOR).
   - Restricted CORS to `FRONTEND_URL` and `DASHBOARD_URL`.
10. **Verification status**:
    - Node assertion test passed: `toPaise`/`toRupees` precision, JWT signing, `GET /health` (`200`), and `401` blocking on `/api/wallet`, `/api/holdings`, `/api/orders`, and invalid-token `/api/auth/me`.
    - `frontend` build (`npm run build`) succeeded (`exit code 0`).
    - `dashboard` build (`npm run build`) compiled cleanly with zero warnings (`exit code 0`).
11. **Interview Q&A**:
    - *Q: Why store money in integer paise instead of floating-point rupees?* → Binary floats cannot represent base-10 fractions like `0.1` cleanly, causing cumulative rounding errors in balances and P&L. Integer paise make arithmetic exact.
    - *Q: How do you prevent duplicate ₹1,00,000 initial wallet grants under race conditions?* → MongoDB atomic `findOneAndUpdate` with `upsert: true` and `$setOnInsert` on a uniquely indexed `userId`. Only the single insert succeeds with `updatedExisting === false`.
    - *Q: What is IDOR and how did you prevent it?* → Insecure Direct Object Reference occurs when an API trusts a client-supplied `userId` to fetch/modify records. We derive `userId` strictly from the verified JWT (`req.user.id`).
    - *Q: Why pass the cross-origin handoff token via `#token=` instead of `?token=`?* → URL hash fragments are processed client-side only and are never transmitted in HTTP requests or logged by servers/proxies.

---

## 3. Remaining Roadmap

1. **Commit Milestone 2** (pending user approval).
2. **Phase 3 — UI/UX Redesign & Dark/Light Mode**: Centralized Tradix design tokens (`#0B1120`, `#111827`, `#10B981`, `#3B82F6`, `#F8FAFC`, `#EF4444`, `#94A3B8`), Inter/Manrope typography, persistent theme toggle, redesigned Landing Page, and responsive Dashboard layout with 13-item sidebar.
3. **Phase 4 — Paper Trading Engine & Portfolio Analytics**: Atomic BUY/SELL execution (market & limit), fund reservation/release, weighted-average purchase price, realized/unrealized P&L, idempotency keys, portfolio reset, and Recharts analytics.
4. **Phase 5 — Market Data Service, Stock Screener, Watchlists & Heatmap**: Deterministic Indian stock market catalog (NSE/BSE), caching, screener with search/sort/filter/pagination, stock details + candlestick chart, custom watchlists, and market heatmap.
5. **Phase 6 — Smart Price Alerts, Notifications, Trading Journal & Financial Calculators**: `node-cron` alert evaluator (duplicate-safe), notification center, trade-linked journal + win rate, and 5 interactive calculators.
6. **Phase 7 — Tradix AI Assistant**: Backend AI proxy (Gemini/OpenAI + deterministic demo fallback), consent gate for portfolio context, rate limiting, and disclaimers.
7. **Phase 8 — Testing, Security Audit & Final Documentation**: Jest + Supertest suite covering all required scenarios, seed script, API documentation, and full `README.md`.
