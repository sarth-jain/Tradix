import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import {
  StockAllocationBarChart,
  SectorAllocationChart,
  BenchmarkComparisonChart,
} from "./PortfolioCharts";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const insightBadgeColor = {
  warning: "var(--warning)",
  good: "var(--accent-primary)",
  info: "var(--accent-secondary)",
};

const Holdings = ({ compact = false }) => {
  const [failed, setFailed] = useState(false);
  const [allHoldings, setAllHoldings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { portfolioVersion, openOrderWindow, triggerRefresh } = useContext(GeneralContext);

  useEffect(() => {
    setIsLoading(true);
    setFailed(false);
    const reqs = compact
      ? [apiClient.get("/api/holdings")]
      : [apiClient.get("/api/holdings"), apiClient.get("/api/portfolio/analytics")];

    Promise.all(reqs)
      .then(([holdRes, anaRes]) => {
        setAllHoldings(holdRes.data || []);
        if (anaRes) setAnalytics(anaRes.data);
      })
      .catch(() => setFailed(true))
      .finally(() => setIsLoading(false));
  }, [portfolioVersion, compact]);

  if (failed) return <div role="alert" className="card">Could not load holdings. <button className="btn btn-outline" onClick={triggerRefresh}>Retry</button></div>;

  const totalInvestment = allHoldings.reduce(
    (sum, stock) => sum + stock.avg * stock.qty,
    0
  );
  const currentValue = allHoldings.reduce(
    (sum, stock) => sum + stock.price * stock.qty,
    0
  );
  const pnl = currentValue - totalInvestment;
  const pnlPercent =
    totalInvestment > 0 ? ((pnl / totalInvestment) * 100).toFixed(2) : "0.00";
  const pnlClass = pnl >= 0 ? "profit" : "loss";

  const summary = analytics?.summary;
  const conc = analytics?.concentration;
  const best = analytics?.bestPerformer;
  const worst = analytics?.worstPerformer;
  const bench = analytics?.benchmarkComparison;

  return (
    <div>
      {!compact && (
        <div className="page-header">
          <div>
            <h1 className="page-title">Portfolio & Analytics ({allHoldings.length})</h1>
            <p className="page-subtitle">
              Stock allocation, sector diversification, concentration risk, and NIFTY 50 benchmark comparison.
            </p>
          </div>
          <Link to="/trade" className="btn btn-green">
            Trade Stocks
          </Link>
        </div>
      )}

      {compact && <h3 className="title">Current Holdings ({allHoldings.length})</h3>}

      <div className={compact ? "" : "card"}>
        {isLoading ? (
          <div className="skeleton" style={{ height: "160px" }} />
        ) : allHoldings.length === 0 ? (
          <div className="empty-state">
            <h4>No equity holdings yet</h4>
            <p>Buy stocks from Markets or the Watchlist to start building your simulated portfolio.</p>
            {!compact && (
              <Link to="/trade" className="btn btn-blue">
                Start Paper Trading
              </Link>
            )}
          </div>
        ) : (
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Sector</th>
                  <th>Qty.</th>
                  <th>Avg. cost</th>
                  <th>LTP</th>
                  <th>Cur. val</th>
                  <th>P&L</th>
                  <th>Net chg.</th>
                  <th>Trade</th>
                </tr>
              </thead>
              <tbody>
                {allHoldings.map((stock) => {
                  const curValue = stock.price * stock.qty;
                  const stockPnl = curValue - stock.avg * stock.qty;
                  const profClass = stockPnl >= 0.0 ? "profit" : "loss";

                  return (
                    <tr key={stock._id || stock.name}>
                      <td>
                        <Link to={`/stocks/${stock.name}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                          {stock.name}
                        </Link>
                      </td>
                      <td style={{ color: "var(--text-muted)" }}>{stock.sector || "General"}</td>
                      <td>
                        {stock.qty}
                        {stock.reservedQty > 0 ? ` (${stock.reservedQty} locked)` : ""}
                      </td>
                      <td>₹{stock.avg.toFixed(2)}</td>
                      <td>₹{stock.price.toFixed(2)}</td>
                      <td>₹{curValue.toFixed(2)}</td>
                      <td className={profClass}>₹{stockPnl.toFixed(2)}</td>
                      <td className={profClass}>{stock.net}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => openOrderWindow(stock.name, "BUY", stock.price)}
                          className="btn btn-blue"
                          style={{ padding: "3px 8px", fontSize: "11px", marginRight: "4px" }}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrderWindow(stock.name, "SELL", stock.price)}
                          className="btn btn-danger"
                          style={{ padding: "3px 8px", fontSize: "11px" }}
                        >
                          S
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!compact && analytics && (
        <>
          <div className="kpi-grid" style={{ marginTop: "18px" }}>
            <div className="card">
              <div className="kpi-label">Total Investment</div>
              <div className="kpi-value">{formatINR(totalInvestment)}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Current Holdings Value</div>
              <div className="kpi-value">{formatINR(currentValue)}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Unrealized P&L</div>
              <div className={`kpi-value ${pnlClass}`}>
                {formatINR(pnl)} ({pnl >= 0 ? "+" : ""}
                {pnlPercent}%)
              </div>
            </div>
            <div className="card">
              <div className="kpi-label">Realized P&L</div>
              <div className={`kpi-value ${(summary?.realizedPnl || 0) >= 0 ? "profit" : "loss"}`}>
                {formatINR(summary?.realizedPnl)}
              </div>
            </div>
            <div className="card">
              <div className="kpi-label">Concentration Risk</div>
              <div className="kpi-value">{conc?.riskLevel || "None"}</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
                HHI: {conc?.herfindahlIndex || 0} · Top: {conc?.topStockWeightPercent || 0}%
              </div>
            </div>
          </div>

          {allHoldings.length > 0 && (
            <div className="split-grid" style={{ marginBottom: "18px" }}>
              <div className="card">
                <h3 className="title">Stock-wise Capital Allocation</h3>
                <StockAllocationBarChart stockAllocation={analytics.stockAllocation} />
              </div>
              <div className="card">
                <h3 className="title">Sector Breakdown</h3>
                <SectorAllocationChart sectorAllocation={analytics.sectorAllocation} />
              </div>
            </div>
          )}

          <div className="split-grid" style={{ marginBottom: "18px" }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "16px" }}>Benchmark Comparison (vs NIFTY 50 Demo)</h3>
                <span className="demo-chip">
                  Alpha: {bench?.alphaPercent >= 0 ? "+" : ""}
                  {bench?.alphaPercent || 0}%
                </span>
              </div>
              <BenchmarkComparisonChart benchmarkComparison={bench} />
            </div>

            <div className="card">
              <h3 className="title">Performance & Diversification Insights</h3>

              {best && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
                  <div style={{ padding: "10px 12px", borderRadius: "10px", background: "var(--bg-elevated)", border: "1px solid var(--border-color)" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Best Performer</div>
                    <strong>{best.symbol}</strong>
                    <div className={best.unrealizedPnlPercent >= 0 ? "profit" : "loss"} style={{ fontSize: "13px", fontWeight: 600 }}>
                      {best.unrealizedPnlPercent >= 0 ? "+" : ""}
                      {best.unrealizedPnlPercent}% ({formatINR(best.unrealizedPnl)})
                    </div>
                  </div>
                  <div style={{ padding: "10px 12px", borderRadius: "10px", background: "var(--bg-elevated)", border: "1px solid var(--border-color)" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Worst Performer</div>
                    <strong>{worst.symbol}</strong>
                    <div className={worst.unrealizedPnlPercent >= 0 ? "profit" : "loss"} style={{ fontSize: "13px", fontWeight: 600 }}>
                      {worst.unrealizedPnlPercent >= 0 ? "+" : ""}
                      {worst.unrealizedPnlPercent}% ({formatINR(worst.unrealizedPnl)})
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {(analytics.diversificationInsights || []).map((ins) => (
                  <div
                    key={ins.title}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "10px",
                      background: "var(--bg-elevated)",
                      borderLeft: `4px solid ${insightBadgeColor[ins.level] || "var(--accent-secondary)"}`,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "13px" }}>{ins.title}</div>
                    <div style={{ fontSize: "12.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                      {ins.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Holdings;
