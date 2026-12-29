import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";

const MarketsView = () => {
  const [stocks, setStocks] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("all");
  const [loading, setLoading] = useState(true);
  const { openOrderWindow } = useContext(GeneralContext);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/api/market/stocks", {
        params: { search, sector, limit: 25 },
      })
      .then((res) => {
        setStocks(res.data.stocks || []);
        if (res.data.sectors) setSectors(res.data.sectors);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, sector]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Markets (Demo Feed)</h1>
          <p className="page-subtitle">
            Deterministic NSE stock quotes for simulated paper trading. Never labeled as live exchange feeds.
          </p>
        </div>
        <span className="demo-chip">Tradix Demo Market Feed</span>
      </div>

      <div className="card" style={{ marginBottom: "18px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <input
          type="text"
          className="input-field"
          style={{ flex: "1 1 240px" }}
          placeholder="Search by symbol or company name (e.g., INFY, RELIANCE, TCS)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input-field"
          style={{ width: "200px" }}
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          aria-label="Filter by sector"
        >
          <option value="all">All Sectors</option>
          {sectors.map((sec) => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="skeleton" style={{ height: "220px" }} />
        ) : stocks.length === 0 ? (
          <div className="empty-state">
            <h4>No matching stocks</h4>
            <p>Try clearing your search or sector filter.</p>
          </div>
        ) : (
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Company</th>
                  <th>Sector</th>
                  <th>Price (₹)</th>
                  <th>Change</th>
                  <th>P/E</th>
                  <th>M.Cap (Cr)</th>
                  <th>Trade</th>
                </tr>
              </thead>
              <tbody>
                {stocks.map((s) => (
                  <tr key={s.symbol}>
                    <td>
                      <Link to={`/stocks/${s.symbol}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                        {s.symbol}
                      </Link>
                    </td>
                    <td>{s.name}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.sector}</td>
                    <td>₹{s.price.toFixed(2)}</td>
                    <td className={s.isDown ? "loss" : "profit"}>
                      {s.changePercent >= 0 ? "+" : ""}
                      {s.changePercent}%
                    </td>
                    <td>{s.peRatio}</td>
                    <td>₹{s.marketCapCr.toLocaleString("en-IN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-blue"
                          style={{ padding: "4px 10px", fontSize: "12px" }}
                          onClick={() => openOrderWindow(s.symbol, "BUY", s.price)}
                        >
                          Buy
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          style={{ padding: "4px 10px", fontSize: "12px" }}
                          onClick={() => openOrderWindow(s.symbol, "SELL", s.price)}
                        >
                          Sell
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketsView;
