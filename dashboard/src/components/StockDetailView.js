import React, { useEffect, useState, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useToast } from "../context/ToastContext";
import { CandlestickChart } from "./CandlestickChart";

const TIMEFRAMES = [
  { label: "7D", days: 7 },
  { label: "14D", days: 14 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

const StockDetailView = () => {
  const { symbol } = useParams();
  const upperSymbol = String(symbol || "").toUpperCase();

  const [stock, setStock] = useState(null);
  const [candles, setCandles] = useState([]);
  const [days, setDays] = useState(30);
  const [watchlists, setWatchlists] = useState([]);
  const [selectedWatchlistId, setSelectedWatchlistId] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const { openOrderWindow } = useContext(GeneralContext);
  const { showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    Promise.all([
      apiClient.get(`/api/market/stocks/${encodeURIComponent(upperSymbol)}`),
      apiClient.get(`/api/market/stocks/${encodeURIComponent(upperSymbol)}/history?days=${days}`),
      apiClient.get("/api/watchlists"),
    ])
      .then(([stkRes, histRes, wlRes]) => {
        setStock(stkRes.data.stock);
        setCandles(histRes.data.candles || []);
        const lists = wlRes.data.watchlists || [];
        setWatchlists(lists);
        if (lists.length > 0 && !selectedWatchlistId) {
          setSelectedWatchlistId(lists[0].id);
        }
      })
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [upperSymbol, days, selectedWatchlistId]);

  const handleAddToWatchlist = async () => {
    if (!selectedWatchlistId) return;
    try {
      const res = await apiClient.post(`/api/watchlists/${selectedWatchlistId}/stocks`, {
        symbol: upperSymbol,
      });
      showToast(res.data.message || `${upperSymbol} added to watchlist.`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add to watchlist.", "error");
    }
  };

  if (loading) {
    return <div className="card skeleton" style={{ height: "420px" }} />;
  }

  if (notFound || !stock) {
    return (
      <div className="card empty-state">
        <h4>Stock '{upperSymbol}' not found</h4>
        <p>Return to the Market Screener to browse available NSE demo instruments.</p>
        <Link to="/screener" className="btn btn-blue">
          Open Stock Screener
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h1 className="page-title">{stock.symbol}</h1>
            <span className="demo-chip">{stock.exchange} · {stock.sector}</span>
            <span className="demo-chip">{stock.dataSource}</span>
          </div>
          <p className="page-subtitle">{stock.name}</p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => openOrderWindow(stock.symbol, "BUY", stock.price)}
          >
            Buy ₹{stock.price.toFixed(2)}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => openOrderWindow(stock.symbol, "SELL", stock.price)}
          >
            Sell
          </button>
          {watchlists.length > 0 && (
            <div style={{ display: "flex", gap: "6px" }}>
              <select
                className="input-field"
                style={{ width: "150px" }}
                value={selectedWatchlistId}
                onChange={(e) => setSelectedWatchlistId(e.target.value)}
                aria-label="Select watchlist"
              >
                {watchlists.map((wl) => (
                  <option key={wl.id} value={wl.id}>
                    {wl.name}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-outline" onClick={handleAddToWatchlist}>
                + Watchlist
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Last Traded Price (Demo)</div>
          <div className="kpi-value">₹{stock.price.toFixed(2)}</div>
          <div className={stock.isDown ? "loss" : "profit"} style={{ fontSize: "12.5px", marginTop: "4px" }}>
            {stock.change >= 0 ? "+" : ""}
            {stock.change.toFixed(2)} ({stock.changePercent >= 0 ? "+" : ""}
            {stock.changePercent}%)
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Day Range</div>
          <div className="kpi-value" style={{ fontSize: "18px" }}>
            ₹{stock.dayLow.toFixed(2)} – ₹{stock.dayHigh.toFixed(2)}
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
            Prev Close: ₹{stock.prevClose.toFixed(2)}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">52W Range</div>
          <div className="kpi-value" style={{ fontSize: "18px" }}>
            ₹{stock.fiftyTwoWeekLow.toFixed(2)} – ₹{stock.fiftyTwoWeekHigh.toFixed(2)}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Market Cap & P/E</div>
          <div className="kpi-value" style={{ fontSize: "18px" }}>
            ₹{stock.marketCapCr.toLocaleString("en-IN")} Cr
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
            P/E Ratio: {stock.peRatio} · Vol: {stock.volume.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "16px" }}>Historical OHLC Candlestick Chart</h3>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              Simulated historical candles anchored on demo quote · Hover bars for OHLC & volume
            </span>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.days}
                type="button"
                className={`btn ${days === tf.days ? "btn-blue" : "btn-outline"}`}
                style={{ padding: "5px 12px", fontSize: "12px" }}
                onClick={() => setDays(tf.days)}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        <CandlestickChart candles={candles} />
      </div>
    </div>
  );
};

export default StockDetailView;
