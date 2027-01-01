import React, { useEffect, useState, useContext, useCallback } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useToast } from "../context/ToastContext";

const AlertsView = () => {
  const [alerts, setAlerts] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [symbol, setSymbol] = useState("RELIANCE");
  const [condition, setCondition] = useState("ABOVE");
  const [targetPrice, setTargetPrice] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editCondition, setEditCondition] = useState("ABOVE");
  const [loading, setLoading] = useState(true);

  const { triggerRefresh } = useContext(GeneralContext);
  const { showToast } = useToast();

  const loadAlerts = useCallback(() => {
    setLoading(true);
    const params = filter === "ALL" ? {} : { status: filter };
    apiClient
      .get("/api/alerts", { params })
      .then((res) => setAlerts(res.data.alerts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    apiClient
      .get("/api/market/stocks?limit=50")
      .then((res) => {
        const list = res.data.stocks || [];
        setStocks(list);
        if (list.length > 0 && !targetPrice) {
          setSymbol(list[0].symbol);
          setTargetPrice(String(list[0].price));
        }
      })
      .catch(() => {});
  }, [targetPrice]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const selectedQuote = stocks.find((s) => s.symbol === symbol);

  const handleCreate = async (e) => {
    e.preventDefault();
    const priceNum = Number(targetPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      showToast("Enter a valid positive target price.", "error");
      return;
    }

    try {
      const res = await apiClient.post("/api/alerts", {
        symbol,
        condition,
        targetPrice: priceNum,
      });
      showToast(res.data.message || "Price alert created.", "success");
      loadAlerts();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to create alert.", "error");
    }
  };

  const handleUpdate = async (id) => {
    const priceNum = Number(editPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      showToast("Enter a valid positive target price.", "error");
      return;
    }
    try {
      await apiClient.put(`/api/alerts/${id}`, {
        condition: editCondition,
        targetPrice: priceNum,
      });
      setEditingId(null);
      showToast("Price alert updated.", "success");
      loadAlerts();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update alert.", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/api/alerts/${id}`);
      showToast("Price alert deleted.", "info");
      loadAlerts();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete alert.", "error");
    }
  };

  const handleEvaluateNow = async () => {
    try {
      const res = await apiClient.post("/api/alerts/evaluate");
      showToast(res.data.message, res.data.triggeredCount > 0 ? "success" : "info");
      loadAlerts();
      triggerRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Evaluation failed.", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Smart Price Alerts</h1>
          <p className="page-subtitle">
            Set price targets. The local demo checks them when you advance prices. The persistent server checks every minute.
          </p>
        </div>
        <button type="button" className="btn btn-blue" onClick={handleEvaluateNow}>
          Check Alerts Now
        </button>
      </div>

      <div className="card" style={{ marginBottom: "18px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "15.5px" }}>Create Price Alert</h3>
        <form
          onSubmit={handleCreate}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "12px",
            alignItems: "end",
          }}
        >
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>
              Stock ({selectedQuote ? `Demo LTP: ₹${selectedQuote.price}` : "..."})
            </label>
            <select
              className="input-field"
              value={symbol}
              onChange={(e) => {
                const sym = e.target.value;
                setSymbol(sym);
                const q = stocks.find((s) => s.symbol === sym);
                if (q) setTargetPrice(String(q.price));
              }}
            >
              {stocks.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} (₹{s.price})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>
              Condition
            </label>
            <select
              className="input-field"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="ABOVE">Price rises ABOVE (≥)</option>
              <option value="BELOW">Price drops BELOW (≤)</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>
              Target Price (₹)
            </label>
            <input
              type="number"
              step="0.05"
              min="0.05"
              className="input-field"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-green">
            + Create Alert
          </button>
        </form>
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
        {["ALL", "ACTIVE", "TRIGGERED"].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`btn ${filter === tab ? "btn-blue" : "btn-outline"}`}
            onClick={() => setFilter(tab)}
          >
            {tab === "ALL" ? "All Alerts" : tab === "ACTIVE" ? "Active" : "Triggered"}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="skeleton" style={{ height: "160px" }} />
        ) : alerts.length === 0 ? (
          <div className="empty-state">
            <h4>No price alerts in this view</h4>
            <p>Create an alert above to get notified when a stock crosses your target price.</p>
          </div>
        ) : (
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Condition</th>
                  <th>Target Price</th>
                  <th>Current LTP</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/stocks/${a.symbol}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                        {a.symbol}
                      </Link>
                    </td>
                    <td>
                      {editingId === a.id ? (
                        <select
                          className="input-field"
                          style={{ width: "130px" }}
                          value={editCondition}
                          onChange={(e) => setEditCondition(e.target.value)}
                        >
                          <option value="ABOVE">ABOVE</option>
                          <option value="BELOW">BELOW</option>
                        </select>
                      ) : (
                        a.condition
                      )}
                    </td>
                    <td>
                      {editingId === a.id ? (
                        <input
                          type="number"
                          step="0.05"
                          className="input-field"
                          style={{ width: "120px" }}
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                        />
                      ) : (
                        `₹${Number(a.targetPrice).toFixed(2)}`
                      )}
                    </td>
                    <td>{a.currentPrice !== null ? `₹${a.currentPrice.toFixed(2)}` : "Unavailable"}</td>
                    <td>
                      <span
                        className={a.status === "TRIGGERED" ? "profit" : ""}
                        style={{ fontWeight: 600 }}
                      >
                        {a.status}
                        {a.triggeredPrice ? ` @ ₹${a.triggeredPrice.toFixed(2)}` : ""}
                      </span>
                    </td>
                    <td>
                      {editingId === a.id ? (
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            className="btn btn-green"
                            style={{ padding: "4px 10px", fontSize: "12px" }}
                            onClick={() => handleUpdate(a.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "4px 10px", fontSize: "12px" }}
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: "6px" }}>
                          {a.status === "ACTIVE" && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: "4px 10px", fontSize: "12px" }}
                              onClick={() => {
                                setEditingId(a.id);
                                setEditCondition(a.condition);
                                setEditPrice(String(a.targetPrice));
                              }}
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "4px 10px", fontSize: "12px", color: "var(--danger)" }}
                            onClick={() => handleDelete(a.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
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

export default AlertsView;
