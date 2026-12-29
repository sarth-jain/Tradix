import React, { useEffect, useState, useContext, useCallback } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useToast } from "../context/ToastContext";

const WatchlistsView = () => {
  const [watchlists, setWatchlists] = useState([]);
  const [allStocks, setAllStocks] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [newListName, setNewListName] = useState("");
  const [renameText, setRenameText] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [stockToAdd, setStockToAdd] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);

  const { openOrderWindow } = useContext(GeneralContext);
  const { showToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [wlRes, stkRes] = await Promise.all([
        apiClient.get("/api/watchlists"),
        apiClient.get("/api/market/stocks?limit=50"),
      ]);
      const lists = wlRes.data.watchlists || [];
      const catalog = stkRes.data.stocks || [];
      setWatchlists(lists);
      setAllStocks(catalog);
      if (lists.length > 0 && !lists.some((l) => l.id === activeId)) {
        setActiveId(lists[0].id);
      }
      if (catalog.length > 0 && !stockToAdd) {
        setStockToAdd(catalog[0].symbol);
      }
    } catch {
      showToast("Failed to load watchlists.", "error");
    } finally {
      setLoading(false);
    }
  }, [activeId, stockToAdd, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeWatchlist = watchlists.find((w) => w.id === activeId) || watchlists[0];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      const res = await apiClient.post("/api/watchlists", { name: newListName.trim() });
      const created = res.data.watchlist;
      setWatchlists((prev) => [...prev, created]);
      setActiveId(created.id);
      setNewListName("");
      showToast(`Created watchlist "${created.name}".`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not create watchlist.", "error");
    }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!activeWatchlist || !renameText.trim()) return;
    try {
      const res = await apiClient.put(`/api/watchlists/${activeWatchlist.id}`, {
        name: renameText.trim(),
      });
      setWatchlists((prev) =>
        prev.map((w) => (w.id === activeWatchlist.id ? res.data.watchlist : w))
      );
      setIsRenaming(false);
      showToast("Watchlist renamed.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not rename watchlist.", "error");
    }
  };

  const handleDelete = async () => {
    if (!activeWatchlist) return;
    if (!window.confirm(`Delete watchlist "${activeWatchlist.name}"?`)) return;
    try {
      await apiClient.delete(`/api/watchlists/${activeWatchlist.id}`);
      const remaining = watchlists.filter((w) => w.id !== activeWatchlist.id);
      setWatchlists(remaining);
      setActiveId(remaining[0]?.id || "");
      showToast("Watchlist deleted.", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete watchlist.", "error");
    }
  };

  const handleAddStock = async () => {
    if (!activeWatchlist || !stockToAdd) return;
    try {
      const res = await apiClient.post(`/api/watchlists/${activeWatchlist.id}/stocks`, {
        symbol: stockToAdd,
      });
      setWatchlists((prev) =>
        prev.map((w) => (w.id === activeWatchlist.id ? res.data.watchlist : w))
      );
      showToast(res.data.message, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not add stock.", "error");
    }
  };

  const handleRemoveStock = async (symbol) => {
    if (!activeWatchlist) return;
    try {
      const res = await apiClient.delete(
        `/api/watchlists/${activeWatchlist.id}/stocks/${encodeURIComponent(symbol)}`
      );
      setWatchlists((prev) =>
        prev.map((w) => (w.id === activeWatchlist.id ? res.data.watchlist : w))
      );
      showToast(res.data.message, "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not remove stock.", "error");
    }
  };

  let displayedStocks = [...(activeWatchlist?.stocks || [])];
  if (search.trim()) {
    const q = search.toLowerCase();
    displayedStocks = displayedStocks.filter(
      (s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }
  if (sortBy === "symbol") displayedStocks.sort((a, b) => a.symbol.localeCompare(b.symbol));
  if (sortBy === "price") displayedStocks.sort((a, b) => b.price - a.price);
  if (sortBy === "changePercent") displayedStocks.sort((a, b) => b.changePercent - a.changePercent);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Custom Watchlists</h1>
          <p className="page-subtitle">
            Organize stocks into multiple watchlists, sort by price or change, and launch orders directly.
          </p>
        </div>

        <form onSubmit={handleCreate} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            type="text"
            className="input-field"
            style={{ width: "200px" }}
            placeholder="New watchlist name..."
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            maxLength={40}
          />
          <button type="submit" className="btn btn-green">
            + Create Watchlist
          </button>
        </form>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {watchlists.map((wl) => (
          <button
            key={wl.id}
            type="button"
            className={`btn ${activeWatchlist?.id === wl.id ? "btn-blue" : "btn-outline"}`}
            onClick={() => {
              setActiveId(wl.id);
              setIsRenaming(false);
            }}
          >
            {wl.name} ({wl.stocks?.length || 0})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card skeleton" style={{ height: "240px" }} />
      ) : !activeWatchlist ? (
        <div className="card empty-state">
          <h4>No watchlists found</h4>
          <p>Create your first custom watchlist above.</p>
        </div>
      ) : (
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            {isRenaming ? (
              <form onSubmit={handleRename} style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  className="input-field"
                  value={renameText}
                  onChange={(e) => setRenameText(e.target.value)}
                  maxLength={40}
                />
                <button type="submit" className="btn btn-green">
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsRenaming(false)}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <h3 style={{ margin: 0 }}>{activeWatchlist.name}</h3>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: "4px 10px", fontSize: "12px" }}
                  onClick={() => {
                    setRenameText(activeWatchlist.name);
                    setIsRenaming(true);
                  }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: "4px 10px", fontSize: "12px", color: "var(--danger)" }}
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </div>
            )}

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <select
                className="input-field"
                style={{ width: "170px" }}
                value={stockToAdd}
                onChange={(e) => setStockToAdd(e.target.value)}
                aria-label="Stock to add"
              >
                {allStocks.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol} (₹{s.price})
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-blue" onClick={handleAddStock}>
                Add Stock
              </button>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "14px" }}>
            <input
              type="text"
              className="input-field"
              style={{ flex: "1 1 200px" }}
              placeholder="Filter stocks in this watchlist..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="input-field"
              style={{ width: "180px" }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort watchlist stocks"
            >
              <option value="default">Sort: Added Order</option>
              <option value="symbol">Sort: Symbol (A-Z)</option>
              <option value="price">Sort: Price (High-Low)</option>
              <option value="changePercent">Sort: % Change</option>
            </select>
          </div>

          {displayedStocks.length === 0 ? (
            <div className="empty-state">
              <h4>This watchlist has no matching stocks</h4>
              <p>Use the selector above to add equities to {activeWatchlist.name}.</p>
            </div>
          ) : (
            <div className="order-table">
              <table>
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Price</th>
                    <th>Change</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedStocks.map((s) => (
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
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            className="btn btn-blue"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => openOrderWindow(s.symbol, "BUY", s.price)}
                          >
                            Buy
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => openOrderWindow(s.symbol, "SELL", s.price)}
                          >
                            Sell
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => handleRemoveStock(s.symbol)}
                          >
                            Remove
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
      )}
    </div>
  );
};

export default WatchlistsView;
