import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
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

  const { user, wallet } = useAuth();
  const { portfolioVersion, openOrderWindow } = useContext(GeneralContext);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    Promise.all([
      apiClient.get("/api/portfolio/analytics"),
      apiClient.get("/api/orders"),
      apiClient.get("/api/market/stocks?limit=5"),
    ])
      .then(([anaRes, ordRes, mktRes]) => {
        if (!active) return;
        setAnalytics(anaRes.data);
        setRecentOrders((ordRes.data || []).slice(0, 5));
        setTopStocks(mktRes.data?.stocks || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [portfolioVersion]);

  const firstName = (user?.name || "Trader").split(" ")[0];
  const s = analytics?.summary;
  const availableBalance = s?.availableCash ?? wallet?.available ?? 100000;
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
          <h1 className="page-title">Welcome back, {firstName}</h1>
          <p className="page-subtitle">
            Portfolio performance, sector allocation, daily P&L, and simulated market overview.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/trade" className="btn btn-green">
            Trade Stocks
          </Link>
          <Link to="/holdings" className="btn btn-outline">
            Full Analytics
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="kpi-grid">
          {[1, 2, 3, 4, 5].map((n) => (
            <div className="card skeleton" style={{ height: "96px" }} key={n} />
          ))}
        </div>
      ) : (
        <div className="kpi-grid">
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
              Cur. Equity: {formatINR(s?.holdingsCurrentValue)}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Daily / Unrealized P&L</div>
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
      )}

      <div className="split-grid" style={{ marginBottom: "18px" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Portfolio Performance History</h3>
            <span className="demo-chip">Snapshot Series</span>
          </div>
          {analytics?.history?.length > 0 ? (
            <PortfolioPerformanceChart history={analytics.history} />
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

      <div className="split-grid">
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
            <h3 style={{ margin: 0, fontSize: "16px" }}>Market Movers (Demo)</h3>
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
