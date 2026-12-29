import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import GeneralContext from "./GeneralContext";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Summary = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topStocks, setTopStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const { user, wallet } = useAuth();
  const { portfolioVersion, openOrderWindow } = useContext(GeneralContext);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    Promise.all([
      apiClient.get("/api/holdings"),
      apiClient.get("/api/orders"),
      apiClient.get("/api/market/stocks?limit=5"),
    ])
      .then(([holdRes, ordRes, mktRes]) => {
        if (!active) return;
        setAllHoldings(holdRes.data || []);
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
  const availableBalance = wallet?.available ?? 100000;
  const realizedPnl = wallet?.realizedPnl ?? 0;

  const totalInvestment = allHoldings.reduce(
    (sum, stock) => sum + stock.avg * stock.qty,
    0
  );
  const currentValue = allHoldings.reduce(
    (sum, stock) => sum + stock.price * stock.qty,
    0
  );
  const unrealizedPnl = currentValue - totalInvestment;
  const pnlPercent =
    totalInvestment > 0 ? ((unrealizedPnl / totalInvestment) * 100).toFixed(2) : "0.00";
  const totalAccountValue = (wallet?.balance ?? 100000) + currentValue;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {firstName}</h1>
          <p className="page-subtitle">
            Simulated portfolio summary, virtual cash balance, and market watch.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/trade" className="btn btn-green">
            Trade Stocks
          </Link>
          <Link to="/holdings" className="btn btn-outline">
            View Holdings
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
            <div className="kpi-label">Total Account Value</div>
            <div className="kpi-value">{formatINR(totalAccountValue)}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Available Virtual Cash</div>
            <div className="kpi-value profit">{formatINR(availableBalance)}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Invested Capital ({allHoldings.length})</div>
            <div className="kpi-value">{formatINR(totalInvestment)}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Unrealized P&L</div>
            <div className={`kpi-value ${unrealizedPnl >= 0 ? "profit" : "loss"}`}>
              {unrealizedPnl >= 0 ? "+" : ""}
              {formatINR(unrealizedPnl)}{" "}
              <small style={{ fontSize: "13px" }}>({pnlPercent}%)</small>
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Realized P&L</div>
            <div className={`kpi-value ${realizedPnl >= 0 ? "profit" : "loss"}`}>
              {realizedPnl >= 0 ? "+" : ""}
              {formatINR(realizedPnl)}
            </div>
          </div>
        </div>
      )}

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
                      <strong>{stock.symbol}</strong>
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
