import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useToast } from "../context/ToastContext";

const ScreenerView = () => {
  const [stocks, setStocks] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [watchlists, setWatchlists] = useState([]);
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("all");
  const [trend, setTrend] = useState("all");
  const [maxPe, setMaxPe] = useState("");
  const [sortBy, setSortBy] = useState("marketCapCr");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const { openOrderWindow } = useContext(GeneralContext);
  const { showToast } = useToast();

  useEffect(() => {
    apiClient
      .get("/api/watchlists")
      .then((res) => setWatchlists(res.data.watchlists || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/api/market/stocks", {
        params: {
          search,
          sector,
          trend,
          maxPe: maxPe || undefined,
          sortBy,
          sortOrder,
          page,
          limit: 8,
        },
      })
      .then((res) => {
        setStocks(res.data.stocks || []);
        if (res.data.sectors) setSectors(res.data.sectors);
        if (res.data.pagination) setPagination(res.data.pagination);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, sector, trend, maxPe, sortBy, sortOrder, page]);

  const handleQuickWatchlist = async (symbol) => {
    const target = watchlists[0];
    if (!target) {
      showToast("Create a watchlist first in the Watchlists tab.", "info");
      return;
    }
    try {
      const res = await apiClient.post(`/api/watchlists/${target.id}/stocks`, { symbol });
      showToast(res.data.message || `${symbol} added to ${target.name}.`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add stock.", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Screener ({pagination.total})</h1>
          <p className="page-subtitle">
            Filter, sort, and paginate NSE demo equities. Click any symbol for historical candlestick charts.
          </p>
        </div>
        <span className="demo-chip">Tradix Demo Market Feed</span>
      </div>

      <div
        className="card"
        style={{
          marginBottom: "18px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
        }}
      >
        <input
          type="text"
          className="input-field"
          placeholder="Search symbol or company..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input-field"
          value={sector}
          onChange={(e) => {
            setSector(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by sector"
        >
          <option value="all">All Sectors</option>
          {sectors.map((sec) => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
        </select>
        <select
          className="input-field"
          value={trend}
          onChange={(e) => {
            setTrend(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by trend"
        >
          <option value="all">All Trends</option>
          <option value="gainers">Gainers Only</option>
          <option value="losers">Losers Only</option>
        </select>
        <input
          type="number"
          className="input-field"
          placeholder="Max P/E (e.g. 35)"
          value={maxPe}
          onChange={(e) => {
            setMaxPe(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input-field"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort field"
        >
          <option value="marketCapCr">Sort: Market Cap</option>
          <option value="price">Sort: Price</option>
          <option value="changePercent">Sort: % Change</option>
          <option value="peRatio">Sort: P/E Ratio</option>
          <option value="volume">Sort: Volume</option>
          <option value="symbol">Sort: Symbol</option>
        </select>
        <select
          className="input-field"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          aria-label="Sort order"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="skeleton" style={{ height: "240px" }} />
        ) : stocks.length === 0 ? (
          <div className="empty-state">
            <h4>No stocks match your screener criteria</h4>
            <p>Relax one or more filters to view matching equities.</p>
          </div>
        ) : (
          <>
            <div className="order-table">
              <table>
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Price</th>
                    <th>Change %</th>
                    <th>Volume</th>
                    <th>M.Cap (Cr)</th>
                    <th>P/E</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stocks.map((s) => (
                    <tr key={s.symbol}>
                      <td>
                        <Link
                          to={`/stocks/${s.symbol}`}
                          style={{ fontWeight: 700, textDecoration: "none" }}
                        >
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
                      <td>{s.volume.toLocaleString("en-IN")}</td>
                      <td>₹{s.marketCapCr.toLocaleString("en-IN")}</td>
                      <td>{s.peRatio}</td>
                      <td>
                        <div style={{ display: "flex", gap: "5px" }}>
                          <button
                            type="button"
                            className="btn btn-blue"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => openOrderWindow(s.symbol, "BUY", s.price)}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => openOrderWindow(s.symbol, "SELL", s.price)}
                          >
                            S
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => handleQuickWatchlist(s.symbol)}
                            title={`Add to ${watchlists[0]?.name || "watchlist"}`}
                          >
                            +WL
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "16px",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} results)
              </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ScreenerView;
