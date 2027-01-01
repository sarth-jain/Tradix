import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import GeneralContext from "./GeneralContext";
import {
  PortfolioPerformanceChart,
  SectorAllocationChart,
} from "./PortfolioCharts";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Summary = () => {
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topStocks, setTopStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [failed, setFailed] = useState(false);
  const [metric, setMetric] = useState("holdingsValue");
  const { user, wallet, refreshAccount } = useAuth();
  const { showToast } = useToast();
  const [preview, setPreview] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const { portfolioVersion, openOrderWindow, triggerRefresh } = useContext(GeneralContext);

  useEffect(() => {
    if (window.location.origin !== "http://localhost:3001") return;
    fetch("/preview.json").then(r => r.json()).then(data => setPreview(data.temporary === true)).catch(() => {});
  }, []);

  async function advanceMarket() {
    setAdvancing(true);
    try {
      const { data } = await apiClient.post("/api/preview/advance", {});
      await refreshAccount();
      triggerRefresh();
      showToast("Price update " + data.step + " · " + data.fills + " orders filled · " + data.triggeredCount + " alerts triggered", "success");
    } catch {
      showToast("Could not advance prices. Refresh to check the current market.", "error");
    } finally {
      setAdvancing(false);
    }
  }

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setFailed(false);

    Promise.all([
      apiClient.get("/api/portfolio/analytics"),
      apiClient.get("/api/orders"),
      apiClient.get("/api/market/stocks?limit=5&sortBy=changePercent"),
    ])
      .then(([anaRes, ordRes, mktRes]) => {
        if (!active) return;
        setAnalytics(anaRes.data);
        setRecentOrders((ordRes.data || []).slice(0, 5));
        setTopStocks(mktRes.data?.stocks || []);
      })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [portfolioVersion]);

  if (failed) return <div className="card" role="alert">
    <h2>Portfolio unavailable</h2>
    <p>We could not load your account and market data.</p>
    <button className="btn btn-green" onClick={triggerRefresh}>Retry</button>
  </div>;
  if (isLoading) return <div className="card skeleton" role="status" aria-label="Loading overview" style={{ height: 240 }} />;

  const firstName = (user?.name || "Trader").split(" ")[0];
  const s = analytics?.summary;
  const availableBalance = s?.availableCash ?? wallet?.available;
  const totalAccountValue = s?.totalAccountValue ?? availableBalance;
  const totalInvestment = s?.totalInvested ?? 0;
  const unrealizedPnl = s?.unrealizedPnl ?? 0;
  const unrealizedPct = s?.unrealizedPnlPercent ?? 0;
  const realizedPnl = s?.realizedPnl ?? wallet?.realizedPnl ?? 0;
  const dayPnl = s?.dayPnl ?? 0;
  const overallReturnPct = s?.overallReturnPercent ?? 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Portfolio overview</h1>
          <p className="page-subtitle">
            {preview ? "Local demo · Advance prices to test limit orders and alerts." : "Welcome back, " + firstName + ". Here’s how your paper trades are doing."}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {preview && <button type="button" disabled={advancing} className="btn btn-outline" onClick={advanceMarket} title="Simulate new stock prices, check pending orders and trigger alerts">{advancing ? "Updating…" : "Advance prices →"}</button>}
          <Link to="/trade" className="btn btn-green">
            Trade Stocks
          </Link>
          <Link to="/holdings" className="btn btn-outline">
            Full Analytics
          </Link>
        </div>
      </div>

        <div className="kpi-grid overview-grid">
          <div className="card">
            <div className="kpi-label">Total Portfolio Value</div>
            <div className="kpi-value">{formatINR(totalAccountValue)}</div>
            <div className={overallReturnPct >= 0 ? "profit" : "loss"} style={{ fontSize: "12px", marginTop: "4px" }}>
              {overallReturnPct >= 0 ? "+" : ""}
              {overallReturnPct}% overall
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Available Virtual Cash</div>
            <div className="kpi-value profit">{formatINR(availableBalance)}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
              Reserved: {formatINR(s?.reservedMargin)}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Invested Capital ({s?.holdingsCount || 0})</div>
            <div className="kpi-value">{formatINR(totalInvestment)}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
              Equity: {formatINR(s?.holdingsCurrentValue)}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Unrealized P&L</div>
            <div className={`kpi-value ${unrealizedPnl >= 0 ? "profit" : "loss"}`}>
              {unrealizedPnl >= 0 ? "+" : ""}
              {formatINR(unrealizedPnl)}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
              Day P&L: {dayPnl >= 0 ? "+" : ""}
              {formatINR(dayPnl)} ({unrealizedPct}% net)
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Realized P&L</div>
            <div className={`kpi-value ${realizedPnl >= 0 ? "profit" : "loss"}`}>
              {realizedPnl >= 0 ? "+" : ""}
              {formatINR(realizedPnl)}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
              {s?.sectorCount || 0} active sectors
            </div>
          </div>
        </div>

      <div className="split-grid" style={{ marginBottom: "18px" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Portfolio history</h3>
            <select className="metric-select" aria-label="Chart metric" value={metric} onChange={e => setMetric(e.target.value)}>
              <option value="holdingsValue">Equity value</option>
              <option value="cashBalance">Cash balance</option>
              <option value="totalAccountValue">Total value</option>
            </select>
          </div>
          {analytics?.history?.length > 0 ? (
            <PortfolioPerformanceChart history={analytics.history} metric={metric} />
          ) : (
            <div className="empty-state">
              <p>Performance snapshots appear automatically as you execute trades.</p>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Sector Allocation</h3>
            <Link to="/holdings" style={{ fontSize: "13px", textDecoration: "none" }}>
              Breakdown →
            </Link>
          </div>
          {analytics?.sectorAllocation?.length > 0 ? (
            <SectorAllocationChart sectorAllocation={analytics.sectorAllocation} />
          ) : (
            <div className="empty-state">
              <h4>No equity sectors yet</h4>
              <p>Buy stocks across sectors to visualize diversification.</p>
            </div>
          )}
        </div>
      </div>

      <div className="split-grid activity-grid">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Recent Orders</h3>
            <Link to="/orders" style={{ fontSize: "13px", textDecoration: "none" }}>
              See all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-state">
              <h4>No orders yet</h4>
              <p>Place your first simulated BUY order from Paper Trading or Markets.</p>
              <Link to="/trade" className="btn btn-blue">
                Start Paper Trading
              </Link>
            </div>
          ) : (
            <div className="order-table">
              <table>
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Mode</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((ord) => (
                    <tr key={ord._id}>
                      <td><strong>{ord.name}</strong></td>
                      <td className={ord.mode === "BUY" ? "profit" : "loss"}>{ord.mode}</td>
                      <td>{ord.qty}</td>
                      <td>{formatINR(ord.executedPrice ?? ord.price)}</td>
                      <td>{ord.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Top gainers</h3>
            <Link to="/markets" style={{ fontSize: "13px", textDecoration: "none" }}>
              Explore →
            </Link>
          </div>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Chg</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {topStocks.map((stock) => (
                  <tr key={stock.symbol}>
                    <td>
                      <Link to={`/stocks/${stock.symbol}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                        {stock.symbol}
                      </Link>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                        {stock.sector}
                      </div>
                    </td>
                    <td>₹{stock.price.toFixed(2)}</td>
                    <td className={stock.isDown ? "loss" : "profit"}>
                      {stock.changePercent >= 0 ? "+" : ""}
                      {stock.changePercent}%
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-blue"
                        style={{ padding: "4px 10px", fontSize: "11.5px" }}
                        onClick={() => openOrderWindow(stock.symbol, "BUY", stock.price)}
                      >
                        Buy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Summary;
