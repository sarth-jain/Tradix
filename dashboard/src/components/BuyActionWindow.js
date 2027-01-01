import React, { useState, useContext, useEffect } from "react";

import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

import "./BuyActionWindow.css";

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const BuyActionWindow = ({ uid, initialMode = "BUY", initialPrice = 0 }) => {
  const { preferences } = useTheme();
  const { showToast } = useToast();
  const [mode, setMode] = useState(initialMode);
  const [orderType, setOrderType] = useState(preferences?.defaultOrderType || "MARKET");
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(initialPrice || 0);
  const [marketPrice, setMarketPrice] = useState(initialPrice || 0);
  const [availableShares, setAvailableShares] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const generalContext = useContext(GeneralContext);
  const { wallet, refreshAccount } = useAuth();

  useEffect(() => {
    let active = true;
    apiClient
      .get(`/api/market/stocks/${encodeURIComponent(uid)}`)
      .then((res) => {
        if (!active) return;
        const price = res.data.stock?.price || 0;
        setMarketPrice(price);
        if (!initialPrice) {
          setStockPrice(price);
        }
      })
      .catch(() => {});

    apiClient
      .get("/api/holdings")
      .then((res) => {
        if (!active) return;
        const match = (res.data || []).find((h) => h.name === uid);
        setAvailableShares(match ? match.availableQty ?? match.qty : 0);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [uid, initialPrice]);

  const effectivePrice = orderType === "MARKET" ? marketPrice : Number(stockPrice) || 0;
  const estTotal = (Number(stockQuantity) || 0) * effectivePrice;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(stockQuantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }
    if (orderType === "LIMIT" && (!Number.isFinite(Number(stockPrice)) || Number(stockPrice) <= 0)) {
      setError("Enter a valid positive limit price.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const res = await apiClient.post("/api/orders", {
        name: uid,
        qty,
        mode,
        orderType,
        ...(orderType === "LIMIT" ? { price: Number(stockPrice) } : {}),
        idempotencyKey,
      });
      await refreshAccount();
      generalContext.triggerRefresh();
      showToast(res.data.message || `${mode} order placed for ${uid}.`, "success");
      generalContext.closeBuyWindow();
    } catch (err) {
      if (err.response?.data?.order?.status === "REJECTED") {
        setIdempotencyKey(createIdempotencyKey());
        generalContext.triggerRefresh();
      }
      const msg = err.response?.data?.message || "Failed to place order.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBuy = mode === "BUY";

  return (
    <div className="order-modal-backdrop" role="dialog" aria-modal="true" aria-label="Order Ticket">
      <div className="order-modal">
        <div
          style={{
            backgroundColor: isBuy ? "var(--accent-secondary)" : "var(--danger)",
            color: "#fff",
            padding: "12px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong>
            {mode} {uid} {marketPrice > 0 ? `(LTP ₹${marketPrice.toFixed(2)})` : ""}
          </strong>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              onClick={() => {
                setMode("BUY");
                setError("");
              }}
              style={{
                border: "1px solid #fff",
                background: isBuy ? "#fff" : "transparent",
                color: isBuy ? "var(--accent-secondary)" : "#fff",
                borderRadius: "6px",
                padding: "3px 10px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("SELL");
                setError("");
              }}
              style={{
                border: "1px solid #fff",
                background: !isBuy ? "#fff" : "transparent",
                color: !isBuy ? "var(--danger)" : "#fff",
                borderRadius: "6px",
                padding: "3px 10px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              SELL
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="order-modal-body">
            <div style={{ display: "flex", gap: "14px", alignItems: "center", fontSize: "13px" }}>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="radio"
                  name="orderType"
                  checked={orderType === "MARKET"}
                  onChange={() => setOrderType("MARKET")}
                />{" "}
                Market
              </label>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="radio"
                  name="orderType"
                  checked={orderType === "LIMIT"}
                  onChange={() => setOrderType("LIMIT")}
                />{" "}
                Limit
              </label>
              <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontSize: "12px" }}>
                {isBuy
                  ? `Avail: ₹${Number(wallet?.available || 0).toLocaleString("en-IN")}`
                  : `Avail Qty: ${availableShares}`}
              </span>
            </div>

            <div className="order-modal-inputs">
              <fieldset>
                <legend>Qty.</legend>
                <input
                  type="number"
                  name="qty"
                  id="qty"
                  min="1"
                  step="1"
                  onChange={(e) => setStockQuantity(e.target.value)}
                  value={stockQuantity}
                />
              </fieldset>
              <fieldset>
                <legend>{orderType === "MARKET" ? "Market Price" : "Limit Price"}</legend>
                <input
                  type="number"
                  name="price"
                  id="price"
                  step="0.05"
                  disabled={orderType === "MARKET"}
                  onChange={(e) => setStockPrice(e.target.value)}
                  value={orderType === "MARKET" ? marketPrice : stockPrice}
                />
              </fieldset>
            </div>

            {error && (
              <p style={{ color: "var(--danger)", fontSize: "12.5px", margin: "12px 0 0" }}>
                {error}
              </p>
            )}
          </div>

          <div className="order-modal-footer">
            <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 600 }}>
              Est. total ₹{estTotal.toFixed(2)}
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="submit"
                className="btn"
                style={{
                  backgroundColor: isBuy ? "var(--accent-secondary)" : "var(--danger)",
                  color: "#fff",
                }}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Placing..." : mode}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => generalContext.closeBuyWindow()}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BuyActionWindow;
