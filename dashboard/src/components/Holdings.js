import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { VerticalGraph } from "./VerticalGraph";

const Holdings = ({ compact = false }) => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { portfolioVersion, openOrderWindow } = useContext(GeneralContext);

  useEffect(() => {
    setIsLoading(true);
    apiClient
      .get("/api/holdings")
      .then((res) => setAllHoldings(res.data || []))
      .catch(() => setAllHoldings([]))
      .finally(() => setIsLoading(false));
  }, [portfolioVersion]);

  const labels = allHoldings.map((subArray) => subArray["name"]);
  const data = {
    labels,
    datasets: [
      {
        label: "LTP (₹)",
        data: allHoldings.map((stock) => stock.price),
        backgroundColor: "rgba(59, 130, 246, 0.55)",
      },
    ],
  };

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

  return (
    <div>
      {!compact && (
        <div className="page-header">
          <div>
            <h1 className="page-title">Portfolio Holdings ({allHoldings.length})</h1>
            <p className="page-subtitle">
              Weighted-average buy costs and live unrealized P&L derived from your executed trades.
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
                      <td><strong>{stock.name}</strong></td>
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

      {allHoldings.length > 0 && (
        <>
          <div className="kpi-grid" style={{ marginTop: "18px" }}>
            <div className="card">
              <div className="kpi-label">Total Investment</div>
              <div className="kpi-value">₹{totalInvestment.toFixed(2)}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Current Value</div>
              <div className="kpi-value">₹{currentValue.toFixed(2)}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Unrealized P&L</div>
              <div className={`kpi-value ${pnlClass}`}>
                ₹{pnl.toFixed(2)} ({pnl >= 0 ? "+" : ""}
                {pnlPercent}%)
              </div>
            </div>
          </div>
          {!compact && (
            <div className="card">
              <VerticalGraph data={data} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Holdings;
