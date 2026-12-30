import React, { useEffect, useState, useCallback } from "react";
import apiClient from "../api/client";
import { useToast } from "../context/ToastContext";

const INITIAL_FORM = {
  symbol: "",
  side: "BUY",
  tradeDate: new Date().toISOString().slice(0, 10),
  quantity: "1",
  entryPrice: "",
  exitPrice: "",
  reason: "",
  strategyTags: "",
  notes: "",
  orderId: "",
};

const JournalView = () => {
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({
    totalEntries: 0,
    completedTrades: 0,
    wins: 0,
    losses: 0,
    winRatePercent: 0,
    netPnl: 0,
  });
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("ALL");
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();

  const loadJournal = useCallback(() => {
    setLoading(true);
    apiClient
      .get("/api/journal", {
        params: {
          search: search || undefined,
          outcome: outcomeFilter === "ALL" ? undefined : outcomeFilter,
        },
      })
      .then((res) => {
        setEntries(res.data.entries || []);
        if (res.data.summary) setSummary(res.data.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, outcomeFilter]);

  useEffect(() => {
    loadJournal();
  }, [loadJournal]);

  useEffect(() => {
    apiClient
      .get("/api/orders")
      .then((res) => {
        const executed = (res.data || []).filter((o) => o.status === "EXECUTED");
        setOrders(executed);
      })
      .catch(() => {});
  }, []);

  const handlePrefillOrder = (orderId) => {
    const ord = orders.find((o) => o._id === orderId);
    if (!ord) {
      setForm((prev) => ({ ...prev, orderId: "" }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      orderId: ord._id,
      symbol: ord.name,
      side: ord.mode,
      quantity: String(ord.qty),
      entryPrice: String(ord.executedPrice ?? ord.price),
      tradeDate: new Date(ord.createdAt || Date.now()).toISOString().slice(0, 10),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      symbol: form.symbol,
      side: form.side,
      tradeDate: form.tradeDate,
      quantity: Number(form.quantity),
      entryPrice: Number(form.entryPrice),
      exitPrice: form.exitPrice ? Number(form.exitPrice) : null,
      reason: form.reason,
      strategyTags: form.strategyTags,
      notes: form.notes,
      ...(form.orderId ? { orderId: form.orderId } : {}),
    };

    try {
      if (editingId) {
        await apiClient.put(`/api/journal/${editingId}`, payload);
        showToast("Journal entry updated.", "success");
      } else {
        await apiClient.post("/api/journal", payload);
        showToast("Journal entry saved.", "success");
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      loadJournal();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save journal entry.", "error");
    }
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setForm({
      symbol: entry.symbol,
      side: entry.side,
      tradeDate: new Date(entry.tradeDate).toISOString().slice(0, 10),
      quantity: String(entry.quantity),
      entryPrice: String(entry.entryPrice),
      exitPrice: entry.exitPrice !== null ? String(entry.exitPrice) : "",
      reason: entry.reason,
      strategyTags: (entry.strategyTags || []).join(", "),
      notes: entry.notes || "",
      orderId: entry.orderId || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this journal entry?")) return;
    try {
      await apiClient.delete(`/api/journal/${id}`);
      showToast("Journal entry deleted.", "info");
      loadJournal();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete entry.", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Personal Trading Journal</h1>
          <p className="page-subtitle">
            Record trade rationale, strategy tags, and outcomes to measure your win rate over completed trades.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Total Journal Entries</div>
          <div className="kpi-value">{summary.totalEntries}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Completed Trades</div>
          <div className="kpi-value">{summary.completedTrades}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Win Rate</div>
          <div className="kpi-value profit">{summary.winRatePercent}%</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
            {summary.wins}W / {summary.losses}L
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Logged Net P&L</div>
          <div className={`kpi-value ${summary.netPnl >= 0 ? "profit" : "loss"}`}>
            ₹{summary.netPnl.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
          <h3 style={{ margin: 0, fontSize: "16px" }}>
            {editingId ? "Edit Journal Entry" : "Log New Trade"}
          </h3>
          {orders.length > 0 && !editingId && (
            <select
              className="input-field"
              style={{ width: "260px" }}
              value={form.orderId}
              onChange={(e) => handlePrefillOrder(e.target.value)}
              aria-label="Prefill from executed order"
            >
              <option value="">Optional: Prefill from executed order...</option>
              {orders.map((o) => (
                <option key={o._id} value={o._id}>
                  {o.mode} {o.name} ({o.qty} @ ₹{o.executedPrice ?? o.price})
                </option>
              ))}
            </select>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", marginBottom: "12px" }}>
            <input
              type="text"
              className="input-field"
              placeholder="Symbol (e.g. INFY)"
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value })}
              required
            />
            <select
              className="input-field"
              value={form.side}
              onChange={(e) => setForm({ ...form, side: e.target.value })}
              aria-label="Trade side"
            >
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
            <input
              type="date"
              className="input-field"
              value={form.tradeDate}
              onChange={(e) => setForm({ ...form, tradeDate: e.target.value })}
              required
            />
            <input
              type="number"
              min="1"
              step="1"
              className="input-field"
              placeholder="Qty"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.05"
              min="0.05"
              className="input-field"
              placeholder="Entry Price (₹)"
              value={form.entryPrice}
              onChange={(e) => setForm({ ...form, entryPrice: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.05"
              min="0.05"
              className="input-field"
              placeholder="Exit Price (optional)"
              value={form.exitPrice}
              onChange={(e) => setForm({ ...form, exitPrice: e.target.value })}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <input
              type="text"
              className="input-field"
              placeholder="Reason for entering the trade *"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            />
            <input
              type="text"
              className="input-field"
              placeholder="Strategy tags (comma separated, e.g. Breakout, Swing)"
              value={form.strategyTags}
              onChange={(e) => setForm({ ...form, strategyTags: e.target.value })}
            />
          </div>

          <textarea
            className="input-field"
            rows={2}
            placeholder="Personal notes & lessons learned..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            style={{ marginBottom: "12px" }}
          />

          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-green">
              {editingId ? "Update Entry" : "Save Journal Entry"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_FORM);
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card" style={{ marginBottom: "18px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <input
          type="text"
          className="input-field"
          style={{ flex: "1 1 220px" }}
          placeholder="Search symbol, reason, or notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input-field"
          style={{ width: "180px" }}
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          aria-label="Filter by outcome"
        >
          <option value="ALL">All Outcomes</option>
          <option value="WIN">WIN</option>
          <option value="LOSS">LOSS</option>
          <option value="BREAKEVEN">BREAKEVEN</option>
          <option value="OPEN">OPEN</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="skeleton" style={{ height: "180px" }} />
        ) : entries.length === 0 ? (
          <div className="empty-state">
            <h4>No journal entries found</h4>
            <p>Log your first trade setup above to build your trading playbook.</p>
          </div>
        ) : (
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Symbol</th>
                  <th>Qty</th>
                  <th>Entry → Exit</th>
                  <th>Outcome / P&L</th>
                  <th>Reason & Tags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.tradeDate).toISOString().slice(0, 10)}</td>
                    <td>
                      <strong>{item.symbol}</strong>{" "}
                      <span className={item.side === "BUY" ? "profit" : "loss"} style={{ fontSize: "11px" }}>
                        {item.side}
                      </span>
                    </td>
                    <td>{item.quantity}</td>
                    <td>
                      ₹{item.entryPrice.toFixed(2)}
                      {item.exitPrice !== null ? ` → ₹${item.exitPrice.toFixed(2)}` : " (Open)"}
                    </td>
                    <td>
                      <strong
                        className={
                          item.outcome === "WIN"
                            ? "profit"
                            : item.outcome === "LOSS"
                            ? "loss"
                            : ""
                        }
                      >
                        {item.outcome}
                      </strong>
                      {item.pnl !== null && (
                        <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                          ₹{item.pnl.toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{item.reason}</div>
                      {item.strategyTags?.length > 0 && (
                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginTop: "4px" }}>
                          {item.strategyTags.map((tag) => (
                            <span className="demo-chip" key={tag}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "4px 8px", fontSize: "12px", color: "var(--danger)" }}
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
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

export default JournalView;
