# Tradix — Living Technical, Architecture & Interview Documentation

> This document is updated after every milestone and meaningful change in Tradix. It tracks implemented features, file changes, database & API architecture, edge cases, security decisions, interview Q&As, and remaining milestones.

---

## 1. Implementation Progress Checklist

- [x] **Phase 1: Baseline Audit & Stability** *(Committed locally: `39cd468`)*
  - [x] Audit `backend`, `frontend`, and `dashboard` directories
  - [x] Fix `HoldingsModel` import, `mongoose.connect` async startup, and order input validation
  - [x] Add `GET /health`, centralized 404/error middleware, and `backend/.env.example`
  - [x] Fix `Watchlist.js` up-arrow styling, unused imports, and `BuyActionWindow.js` validation/async state
- [x] **Phase 2: Authentication, Virtual Wallet & User-Scoped Core** *(Committed & pushed: `b1455f9`)*
  - [x] Modularize backend (`config/`, `middleware/`, `controllers/`, `routes/`, `services/`, `utils/`)
  - [x] Implement JWT issuance (`signAuthToken`) and `requireAuth` Bearer middleware
  - [x] Implement `WalletModel` & `TransactionModel` with integer-paise monetary helpers (`toPaise` / `toRupees`)
  - [x] Guarantee one-time ₹1,00,000 (`10000000` paise) virtual wallet initialization via atomic `$setOnInsert`
  - [x] Scope `Holdings`, `Orders`, and `Positions` schemas/endpoints to `req.user.id`
  - [x] Wire `apiClient` Bearer interceptor, `AuthContext`, `AuthGate`, `Menu` logout, `Summary`, and `Funds` wallet ledger in `dashboard`, plus JWT handoff in `frontend/Signup.js`
- [x] **Phase 3: UI/UX Redesign, Tradix Landing Page & Dark/Light Mode** *(Committed & pushed: `425ed0f`)*
- [x] **Phase 4A: Deterministic Market Data Service & Atomic Paper Trading Engine** *(Committed & pushed: `425ed0f`)*
- [x] **Phase 4B: Advanced Portfolio Analytics** *(Committed & pushed: `229996e`)*
- [x] **Phase 5: Market Explorer, Stock Screener, Candlestick Charts, Custom Watchlists & Heatmap** *(Ready for commit)*
  - [x] `WatchlistModel` + CRUD endpoints (`/api/watchlists`, rename, delete, add/remove stocks with `$addToSet`/`$pull`, auto-seeded default watchlist)
  - [x] Screener backend filters (`trend`, `minPe`, `maxPe`, `minPrice`, `maxPrice`, sorting, pagination) and `GET /api/market/heatmap`
  - [x] `CandlestickChart.js` + `StockDetailView.js` (`/stocks/:symbol`) with OHLC timeframes (`7D`, `14D`, `30D`, `90D`), Buy/Sell, and Add-to-Watchlist
  - [x] `ScreenerView.js`, `WatchlistsView.js`, and accessible `HeatmapView.js` (sector-grouped, Market Cap sized, color + arrow indicators)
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

### Milestone 2 — JWT Authentication, Virtual Wallet (₹1,00,000) & User-Scoped Core (`b1455f9`)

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

### Milestone 3 (Phase 4A) — Deterministic Market Data Service & Atomic Paper Trading Engine (`425ed0f`)

1. **What was implemented**:
   - **Market Data Service (`marketDataService.js`)**: Reusable service providing 20 major Indian NSE stocks (`RELIANCE`, `TCS`, `HDFCBANK`, `INFY`, `ICICIBANK`, etc.), 4 indices (`NIFTY 50`, `SENSEX`, `BANKNIFTY`, `NIFTYIT`), search/sector filtering, sorting, pagination, deterministic 7–180 day OHLCV candle history, 15s TTL caching, and explicit `isDemoData: true` / `"Tradix Demo Market Feed"` labels.
   - **Paper Trading Engine (`tradingEngine.js`)**: Full BUY/SELL Market & Limit order engine with weighted-average purchase price calculation, realized P&L tracking, pending limit fund/share reservation and cancellation, idempotency key deduplication, atomic concurrency guards, and portfolio reset.
   - **Dashboard Trading Integration**: Live demo market quotes in `TopBar` & `Watchlist` (with search), unified BUY/SELL + MARKET/LIMIT modal in `BuyActionWindow.js`, `PENDING` order cancellation in `Orders.js`, quick B/S buttons + enriched unrealized P&L in `Holdings.js`, and confirmed portfolio reset in `Funds.js`.
2. **Why this feature is required**:
   - Transforms Tradix from a static order-logging demo into a real paper trading simulator where every trade enforces financial rules, updates holdings accurately, and tracks realized vs unrealized P&L.
3. **How it works internally**:
   - **Market Orders**: Execute immediately at `quote.price`.
   - **Limit Orders**:
     - `LIMIT BUY` with `limitPrice >= marketPrice` fills immediately; otherwise enters `PENDING` and reserves `qty * limitPrice` in `wallet.reservedPaise`.
     - `LIMIT SELL` with `limitPrice <= marketPrice` fills immediately; otherwise enters `PENDING` and locks `qty` in `holding.reservedQty` so the same shares cannot be sold twice.
   - **Weighted Average Cost**: `newAvgPaise = Math.round((oldQty * oldAvgPaise + buyQty * execPricePaise) / (oldQty + buyQty))`.
   - **Atomic Concurrency Guard**: Uses MongoDB `findOneAndUpdate` with `$expr` preconditions (`balancePaise - reservedPaise >= costPaise` for BUY; `qty - reservedQty >= sellQty` for SELL) plus compensating rollbacks if downstream writes fail. Works on both standalone MongoDB and replica sets.
   - **Idempotency**: Compound unique partial index `{ userId: 1, idempotencyKey: 1 }` prevents double execution on network retries or double-clicks.
4. **Files created/modified**:
   - Created: `backend/services/marketDataService.js`, `backend/controllers/marketController.js`, `backend/routes/marketRoutes.js`, `backend/services/tradingEngine.js`
   - Modified: `backend/index.js`, `backend/schemas/HoldingsSchema.js`, `backend/schemas/OrdersSchema.js`, `backend/controllers/portfolioController.js`, `backend/controllers/walletController.js`, `backend/routes/portfolioRoutes.js`, `backend/routes/walletRoutes.js`, `dashboard/src/components/Dashboard.js`, `dashboard/src/components/GeneralContext.js`, `dashboard/src/components/BuyActionWindow.js`, `dashboard/src/components/Watchlist.js`, `dashboard/src/components/TopBar.js`, `dashboard/src/components/Orders.js`, `dashboard/src/components/Holdings.js`, `dashboard/src/components/Summary.js`, `dashboard/src/components/Funds.js`
5. **Frontend ↔ Backend communication**:
   - `BuyActionWindow.js` generates a per-modal `idempotencyKey`, fetches live demo quote & available shares, posts to `POST /api/orders`, and calls `refreshAccount()` + `triggerRefresh()` so `Summary`, `Holdings`, `Orders`, and `Funds` update immediately.
6. **MongoDB storage/retrieval**:
   - `HoldingsSchema` tracks `qty`, `reservedQty`, `avg`, `avgPaise`.
   - `OrdersSchema` tracks `orderType`, `status`, `executedPrice`, `reservedPaise`, `rejectionReason`, and `idempotencyKey`.
   - `WalletModel` tracks `balancePaise`, `reservedPaise`, and `realizedPnlPaise`.
7. **Key technical decisions**:
   - Used route-level `requireAuth` instead of `router.use(requireAuth)` on unprefixed Express routers so public market endpoints (`/api/market/*`) aren't intercepted.
   - Used atomic conditional `$expr` updates instead of `session.withTransaction()` so atomicity works on both standalone MongoDB and Atlas replica sets.
8. **Edge cases handled**:
   - Fractional/zero/negative quantities (`400`), unknown stock symbols (`400`), insufficient balance (`400` + `REJECTED` order), insufficient/locked shares (`400` + `REJECTED` order), duplicate idempotency keys (`200` replay without double-debit), concurrent BUY race conditions, cancelling non-PENDING orders (`400`), cross-user cancel attempts (`404`), and portfolio reset without `confirm: true` (`400`).
9. **Security considerations**:
   - `MARKET` execution prices are resolved strictly server-side from `marketDataService`.
   - Cancel and reset routes strictly filter by `userId: req.user.id`.
10. **Verification status**:
    - Live MongoDB end-to-end verification passed (`ALL_LIVE_TRADING_TESTS_PASSED`): verified market search/filter/history, register/409/401, invalid inputs, market BUY, idempotency replay, weighted average cost, insufficient funds/holdings, market SELL, limit BUY reserve + cancel, limit SELL share lock + cancel, cross-user isolation, 3-way concurrent BUY race condition, and portfolio reset (with automatic test data cleanup).
    - `dashboard` production build (`npm run build`) compiled cleanly with zero warnings (`exit code 0`).
11. **Interview Q&A**:
    - *Q: How do you prevent race conditions when two concurrent BUY requests arrive at the same time?* → Atomic MongoDB `findOneAndUpdate` with an `$expr` condition checking `balancePaise - reservedPaise >= totalCostPaise` in the filter itself. MongoDB evaluates the filter and applies `$inc` atomically per document.
    - *Q: How does idempotency work for order placement?* → The client generates a unique `idempotencyKey` per order dialog and sends it with `POST /api/orders`. A unique partial index on `{ userId, idempotencyKey }` ensures duplicate submissions return the original order instead of executing twice.
    - *Q: Why separate `balancePaise` and `reservedPaise` instead of subtracting immediately on pending limit buys?* → Separating total balance from reserved margin lets users see both total cash and locked margin, and makes cancellation cleanly release `reservedPaise`.
    - *Q: Why must the backend look up `MARKET` order prices itself instead of trusting `req.body.price`?* → Trusting client prices allows trivial price-tampering exploits; resolving market prices server-side ensures integrity.

---

### Milestone 4 (Phase 3) — UI/UX Redesign, Dark/Light Mode & Persistent Preferences (`425ed0f`)

1. **What was implemented**:
   - **Backend User Preferences (`UserPreferencesSchema.js`, `UserPreferencesModel.js`, `preferencesController.js`, `preferencesRoutes.js`)**: Protected `GET /api/preferences` and `PUT /api/preferences` endpoints persisting `theme` (`"dark" | "light"`), `defaultOrderType` (`"MARKET" | "LIMIT"`), and `aiPortfolioConsent` (`Boolean`) per user.
   - **Original Tradix Landing Page (`frontend/`)**: Redesigned Hero with interactive workspace preview tabs, Features grid, 4-step Paper Trading flow, Analytics & AI education cards, interactive FAQ accordion, and clean Footer/About/Products/Support/Pricing/Signup pages with Inter & Manrope typography and zero fabricated statistics or Zerodha copy.
   - **Responsive Fintech Dashboard Shell (`dashboard/`)**: Collapsible mobile/desktop Sidebar with 14 structured routes, TopBar with demo NIFTY 50/SENSEX pills, Dark/Light mode toggle, Toast notification stack (`ToastContext`), Skeleton loading placeholders, Overview KPI dashboard (`Summary.js`), `MarketsView`, `PaperTradingView`, `SettingsView`, and dark/light modal styling for `BuyActionWindow.js` and `AuthGate.js`.
2. **Why it is required**:
   - Gives Tradix an independent, recruiter-ready fintech brand identity, responsive mobile/tablet/desktop ergonomics, and persistent dark/light preferences.
   - Keeps upcoming Phase 4B–7 sidebar routes cleanly routed to honest `UpcomingModuleCard` placeholders without any fake placeholder data.
3. **How it works internally**:
   - Both `frontend` and `dashboard` store CSS design tokens under `[data-theme="dark"]` and `[data-theme="light"]` in `index.css` and toggle `document.documentElement.setAttribute("data-theme", theme)`.
   - `dashboard/src/context/ThemeContext.js` loads initial theme from `localStorage` to avoid flash-of-wrong-theme, syncs with `GET /api/preferences` after login, and persists updates via `PUT /api/preferences`.
   - `ToastContext.js` manages an auto-expiring toast queue (`3.8s`) displayed globally above modals and content.
4. **Files created/modified**:
   - Created: `backend/schemas/UserPreferencesSchema.js`, `backend/model/UserPreferencesModel.js`, `backend/controllers/preferencesController.js`, `backend/routes/preferencesRoutes.js`, `frontend/src/context/ThemeContext.js`, `frontend/src/landing_page/home/Features.js`, `frontend/src/landing_page/home/PaperTradingSection.js`, `frontend/src/landing_page/home/AnalyticsAndAiSection.js`, `frontend/src/landing_page/home/FaqSection.js`, `dashboard/src/context/ThemeContext.js`, `dashboard/src/context/ToastContext.js`, `dashboard/src/components/Sidebar.js`, `dashboard/src/components/MarketsView.js`, `dashboard/src/components/PaperTradingView.js`, `dashboard/src/components/SettingsView.js`, `dashboard/src/components/UpcomingModuleCard.js`
   - Modified: `backend/index.js`, `frontend/public/index.html`, `frontend/src/index.css`, `frontend/src/index.js`, `frontend/src/landing_page/Navbar.js`, `frontend/src/landing_page/Footer.js`, `frontend/src/landing_page/OpenAccount.js`, `frontend/src/landing_page/home/HomePage.js`, `frontend/src/landing_page/home/Hero.js`, `frontend/src/landing_page/signup/Signup.js`, `frontend/src/landing_page/about/Hero.js`, `frontend/src/landing_page/about/Team.js`, `frontend/src/landing_page/pricing/Hero.js`, `frontend/src/landing_page/pricing/Brokerage.js`, `frontend/src/landing_page/products/Hero.js`, `frontend/src/landing_page/products/ProductsPage.js`, `frontend/src/landing_page/support/Hero.js`, `frontend/src/landing_page/support/CreateTicket.js`, `dashboard/public/index.html`, `dashboard/src/index.css`, `dashboard/src/index.js`, `dashboard/src/components/Home.js`, `dashboard/src/components/Dashboard.js`, `dashboard/src/components/TopBar.js`, `dashboard/src/components/Summary.js`, `dashboard/src/components/Holdings.js`, `dashboard/src/components/Orders.js`, `dashboard/src/components/Funds.js`, `dashboard/src/components/Watchlist.js`, `dashboard/src/components/BuyActionWindow.js`, `dashboard/src/components/BuyActionWindow.css`, `dashboard/src/components/AuthGate.js`
5. **Frontend ↔ Backend communication**:
   - `ThemeContext` fetches `GET /api/preferences` upon authentication and sends `PUT /api/preferences` when the user toggles theme, changes `defaultOrderType`, or toggles `aiPortfolioConsent`.
6. **MongoDB storage/retrieval**:
   - `UserPreferencesModel` uses a unique `userId` index and `findOneAndUpdate` with `upsert: true` so every user has at most one preferences document.
7. **Key technical decisions**:
   - Used CSS custom properties (`var(--bg-primary)`, `var(--bg-secondary)`, etc.) with `[data-theme]` instead of duplicating styles or introducing heavy CSS-in-JS libraries.
   - Added an optimistic local update (`localStorage`) alongside async backend `PUT /api/preferences` so theme switching feels instantaneous.
8. **Edge cases handled**:
   - Invalid `theme` / `defaultOrderType` / non-boolean `aiPortfolioConsent` rejected with `400`; unauthenticated `/api/preferences` rejected with `401`; mobile sidebar auto-closes on navigation click and backdrop click; duplicate `<TopBar />` removed from `Home.js`.
9. **Security considerations**:
   - Preferences routes derive `userId` strictly from `req.user.id` and whitelist only `theme`, `defaultOrderType`, and `aiPortfolioConsent` updates (preventing mass-assignment of `userId` or `_id`).
10. **Verification status**:
    - Backend preferences auth/validation test passed (`PREFERENCES_OFFLINE_CHECKS_PASSED`, `exit code 0`): verified `401` without JWT and `400` validation rejections on invalid `theme`, `defaultOrderType`, and `aiPortfolioConsent`. *(Note: live MongoDB Atlas SRV DNS lookup returned `ENOTFOUND` during this session's network check, so live MongoDB write for `/api/preferences` was not run in this step.)*
    - `frontend` production build (`npm run build`) **compiled successfully with zero warnings** (`exit code 0`).
    - `dashboard` production build (`npm run build`) **compiled successfully with zero warnings** (`exit code 0`).
11. **Interview Q&A**:
    - *Q: How do you implement persistent dark/light mode across sessions and devices without a flash of wrong theme?* → Store the theme in `localStorage` for immediate pre-paint application via `data-theme`, and sync with MongoDB (`GET/PUT /api/preferences`) once authenticated so preferences follow the user across devices.
    - *Q: How do you prevent mass-assignment vulnerabilities in `PUT /api/preferences`?* → Explicitly pick and validate only allowed keys (`theme`, `defaultOrderType`, `aiPortfolioConsent`) into an `updates` object instead of spreading `req.body` directly into `findOneAndUpdate`.
    - *Q: Why use CSS variables (`--bg-primary`, `--text-primary`) for theming instead of conditional inline styles everywhere?* → CSS variables centralize design tokens in one stylesheet, avoid re-rendering JS style objects across component trees, and keep dark/light transitions smooth.

---

### Milestone 5 (Phase 4B) — Advanced Portfolio Analytics & Historical Snapshots (`229996e`)

1. **What was implemented**:
   - **Portfolio Snapshot Persistence (`PortfolioSnapshotSchema.js`, `PortfolioSnapshotModel.js`)**: Stores account valuation snapshots (`totalAccountValuePaise`, `holdingsValuePaise`, `investedPaise`, `cashBalancePaise`, `unrealizedPnlPaise`, `realizedPnlPaise`, `recordedAt`) automatically after every executed BUY, SELL, or portfolio reset.
   - **Portfolio Analytics Service (`analyticsService.js`) & `GET /api/portfolio/analytics`**: Computes total account value, invested capital, realized & unrealized P&L, daily P&L, overall return %, stock-wise & sector-wise allocation weights, best & worst performers, Herfindahl-Hirschman Index (HHI) concentration risk, rule-based diversification insights, chronological performance series, and NIFTY 50 demo benchmark comparison (`marketDataService.getBenchmarkHistory`).
   - **Interactive Financial Charts (`PortfolioCharts.js`)**: Uses Canvas-based `chart.js` (`^4.4.2`) + `react-chartjs-2` (`^5.2.0`)—already in the stack—for Portfolio Performance Line/Area chart, Sector Allocation Doughnut, Stock Allocation Bar chart, and Benchmark Comparison chart inside [Summary.js](file:///d:/Tradix/dashboard/src/components/Summary.js) and [Holdings.js](file:///d:/Tradix/dashboard/src/components/Holdings.js).
2. **Why it is required**:
   - Replaces static or isolated metrics with holistic portfolio intelligence derived directly from stored orders, holdings, wallet balances, and market quotes.
3. **How it works internally**:
   - `computeValuation(wallet, holdings)` evaluates every holding in integer paise (`avgPaise`, `currentPricePaise`, `prevClosePaise`) to calculate exact invested cost, market value, unrealized P&L, and day P&L without floating-point drift.
   - Sector aggregation groups holdings via `Map` and computes sector weights (`currentValuePaise / holdingsValuePaise * 100`) and sector P&L.
   - Concentration risk computes `HHI = sum(weightPercent^2)` (`0` to `10,000`) and Top-1 / Top-3 equity weights to classify risk as `"None"`, `"Low"`, `"Moderate"`, or `"High"`.
   - Diversification insights evaluate factual thresholds (single stock > 35%, top sector > 50%, single-sector exposure, or > 75% uninvested cash).
4. **Files created/modified**:
   - Created: `backend/schemas/PortfolioSnapshotSchema.js`, `backend/model/PortfolioSnapshotModel.js`, `backend/services/analyticsService.js`, `dashboard/src/components/PortfolioCharts.js`
   - Modified: `backend/services/marketDataService.js`, `backend/services/tradingEngine.js`, `backend/controllers/portfolioController.js`, `backend/routes/portfolioRoutes.js`, `dashboard/src/components/Summary.js`, `dashboard/src/components/Holdings.js`, `DEVELOPMENT_LOG.md`
5. **Frontend ↔ Backend communication**:
   - `Summary.js` and `Holdings.js` call `GET /api/portfolio/analytics` whenever `portfolioVersion` increments (after any trade, cancel, or reset), keeping KPIs, charts, and insights in sync.
6. **MongoDB storage/retrieval**:
   - `PortfolioSnapshotSchema` uses compound index `{ userId: 1, recordedAt: 1 }` for fast chronological history retrieval (limited to 90 recent points).
7. **Key technical decisions**:
   - Chose the already-installed Canvas-based `chart.js` + `react-chartjs-2` stack rather than adding another heavy charting library, keeping rendering fast and avoiding unnecessary dependency bloat.
   - Computed HHI concentration and diversification insights server-side so analytics rules are consistent and testable.
8. **Edge cases handled**:
   - Empty portfolio (`0` holdings) returns `bestPerformer: null`, `worstPerformer: null`, `riskLevel: "None"`, `"100% Cash Position"` insight, and automatically seeds an initial ₹1,00,000 baseline snapshot if none exists.
   - Zero `prevHoldingsValue` or `investedPaise` safely guards against division by zero (`0%`).
9. **Security considerations**:
   - `GET /api/portfolio/analytics` is protected by `requireAuth` and scopes all queries strictly to `req.user.id`.
10. **Verification status**:
    - Backend unit & guard check passed (`ANALYTICS_UNIT_CHECKS_PASSED`, `exit code 0`): verified `getBenchmarkHistory(14)`, `401` on `/api/portfolio/analytics`, and exact arithmetic (`totalInvested: 10600`, `holdingsCurrentValue: 11054.4`, `unrealizedPnl: 454.4`, `realizedPnl: 500`, `totalPnl: 954.4`, `bestPerformer: INFY`, `worstPerformer: HDFCBANK`, HHI, and insights) using mocked Mongoose models.
    - `dashboard` production build (`npm run build`) **compiled successfully with zero warnings** (`exit code 0`).
11. **Interview Q&A**:
    - *Q: What is the Herfindahl-Hirschman Index (HHI) and how did you use it for portfolio concentration?* → HHI is the sum of squared percentage weights ($\sum w_i^2$, ranging up to `10,000` for a single stock). Higher values indicate heavy concentration in a few stocks, which we pair with Top-1 weight to classify concentration risk.
    - *Q: Why persist `PortfolioSnapshot` documents instead of replaying every historical order on every dashboard load?* → Replaying all historical orders and historical price ticks on every read grows $O(N)$ over time; pre-computed snapshots let us query chronological performance in $O(1)$ per point via an indexed `{ userId, recordedAt }` query.
    - *Q: How do you separate realized vs unrealized P&L accurately?* → Realized P&L is locked in `wallet.realizedPnlPaise` at the exact moment shares are sold (`(sellPrice - avgCost) * sellQty`), whereas unrealized P&L is computed dynamically from open holdings (`(currentMarketPrice - avgCost) * openQty`).

---

### Milestone 6 (Phase 5) — Stock Screener, Stock Details + Candlestick Charts, Custom Watchlists & Heatmap

1. **What was implemented**:
   - **Custom Watchlists (`WatchlistSchema.js`, `WatchlistModel.js`, `watchlistController.js`, `watchlistRoutes.js`)**: Full CRUD endpoints (`/api/watchlists`, create, rename, delete, add/remove stocks) with automatic `"My Watchlist"` initialization and enriched demo stock quotes.
   - **Extended Market Screener & Heatmap API (`marketDataService.js`, `marketController.js`, `marketRoutes.js`)**: Added `trend` (`gainers`/`losers`), `minPe`/`maxPe`, `minPrice`/`maxPrice` filters to `queryStocks()` and added `GET /api/market/heatmap` grouping stocks by sector with market capitalization totals.
   - **Stock Details + OHLC Candlestick Chart (`CandlestickChart.js`, `StockDetailView.js`)**: Dedicated `/stocks/:symbol` view showing OHLC floating-bar candlesticks (`7D`, `14D`, `30D`, `90D`), day/52W ranges, P/E, market cap, volume, Buy/Sell shortcuts, and Add-to-Watchlist selector.
   - **Screener, Watchlists & Heatmap UI (`ScreenerView.js`, `WatchlistsView.js`, `HeatmapView.js`)**: Searchable/filterable/sortable/paginated screener, multi-watchlist management with search & sort, and responsive market-cap-proportional heatmap with accessible labels and tooltips.
2. **Why it is required**:
   - Connects stock discovery directly to paper trading: users can screen equities, inspect historical candles, organize custom watchlists, spot sector trends on a heatmap, and trade in one click.
3. **How it works internally**:
   - **Candlestick Rendering**: `CandlestickChart.js` overlays two Chart.js floating-bar datasets with `grouped: false` at the same x-axis slot—a 2px `[low, high]` wick and a wider `[min(open,close), max(open,close)]` candle body (with a `0.05` floor for doji candles).
   - **Watchlists**: `$addToSet` prevents duplicate stock symbols inside a watchlist, and a compound unique index `{ userId: 1, name: 1 }` prevents duplicate watchlist names per user.
   - **Heatmap Sizing**: Tile flex-grow weights scale via `Math.max(1, Math.round(Math.sqrt(marketCapCr / 40000)))` so mega-caps render proportionally larger while keeping smaller stocks readable and clickable.
4. **Files created/modified**:
   - Created: `backend/schemas/WatchlistSchema.js`, `backend/model/WatchlistModel.js`, `backend/controllers/watchlistController.js`, `backend/routes/watchlistRoutes.js`, `dashboard/src/components/CandlestickChart.js`, `dashboard/src/components/StockDetailView.js`, `dashboard/src/components/ScreenerView.js`, `dashboard/src/components/WatchlistsView.js`, `dashboard/src/components/HeatmapView.js`
   - Modified: `backend/index.js`, `backend/services/marketDataService.js`, `backend/controllers/marketController.js`, `backend/routes/marketRoutes.js`, `dashboard/src/components/Dashboard.js`, `dashboard/src/components/MarketsView.js`, `dashboard/src/components/Summary.js`, `dashboard/src/components/Holdings.js`, `DEVELOPMENT_LOG.md`
5. **Frontend ↔ Backend communication**:
   - `ScreenerView.js` passes filter/sort/page params to `GET /api/market/stocks`; `WatchlistsView.js` sends authenticated `POST`/`PUT`/`DELETE` calls via `apiClient` and displays toast feedback.
6. **MongoDB storage/retrieval**:
   - `WatchlistSchema` indexes `userId` and enforces `{ userId, name }` uniqueness; every update filters by `{ _id: req.params.id, userId: req.user.id }`.
7. **Key technical decisions**:
   - Built OHLC candlesticks using Chart.js v4 floating bars (`grouped: false`) to maintain zero new dependency overhead and consistent Canvas rendering across dark/light themes.
   - Paired green/red heatmap colors with explicit `▲`/`▼` directional markers and `aria-label` descriptions for accessibility.
8. **Edge cases handled**:
   - Unknown symbol on `/stocks/:symbol` renders a clean 404 recovery card; invalid watchlist names/duplicate names (`400`/`409`) and unknown stock symbols (`400`) are rejected cleanly; doji candles remain visible.
9. **Security considerations**:
   - All `/api/watchlists*` endpoints require `requireAuth` and filter strictly by `req.user.id` so users cannot modify another user's watchlists.
10. **Verification status**:
    - Backend verification script passed (`PHASE5_BACKEND_CHECKS_PASSED`, `exit code 0`): verified `queryStocks` trend/P/E/sort/pagination filters, `getMarketHeatmap`, `GET /api/market/heatmap`, `401` guards on `/api/watchlists`, and `400` validation on empty watchlist name & invalid stock symbol.
    - `dashboard` production build (`npm run build`) **compiled successfully with zero warnings** (`exit code 0`).
11. **Interview Q&A**:
    - *Q: How do you render OHLC candlestick charts without adding a separate charting engine?* → Chart.js floating bars accept `[min, max]` tuples per point. By layering a thin `[low, high]` wick dataset over a wider `[open, close]` body dataset with `grouped: false`, both align on the exact x-coordinate.
    - *Q: How do you prevent duplicate symbols inside a user's watchlist?* → Using MongoDB's `$addToSet` operator atomically ensures a symbol is only appended if not already present in the `symbols` array.
    - *Q: How do you make a financial heatmap accessible to color-blind users?* → Never rely on color alone: pair green/red backgrounds with directional symbols (`▲` / `▼`), signed percentage strings (`+1.44%`), and descriptive `aria-label` attributes.

---

## 3. Remaining Roadmap

1. **Commit Milestone 6 (Phase 5)** *(pending user approval)*.
2. **Phase 6 — Smart Price Alerts, Notifications, Trading Journal & Financial Calculators**.
4. **Phase 5 — Stock Screener, Stock Details + Candlestick Charts, Custom Watchlists & Market Heatmap**.
5. **Phase 6 — Smart Price Alerts, Notifications, Trading Journal & Financial Calculators**.
6. **Phase 7 — Tradix AI Assistant**.
7. **Phase 8 — Automated Jest/Supertest Suite, Security Audit & Final `README.md`**.
