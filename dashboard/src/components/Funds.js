import React, { useEffect, useState, useContext, useCallback } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import GeneralContext from "./GeneralContext";

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Funds = () => {
  const { wallet, refreshAccount } = useAuth();
  const { portfolioVersion, triggerRefresh } = useContext(GeneralContext);
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loadingTx, setLoadingTx] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  const fetchTransactions = useCallback(() => {
    setLoadingTx(true);
    setFailed(false);
    apiClient
      .get("/api/wallet/transactions?limit=15")
      .then((res) => {
        setTransactions(res.data.transactions || []);
      })
      .catch(() => {
        setFailed(true);
      })
      .finally(() => setLoadingTx(false));
  }, []);

  useEffect(() => {
    refreshAccount();
    fetchTransactions();
  }, [refreshAccount, fetchTransactions, portfolioVersion]);

  const handleResetPortfolio = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your virtual portfolio? This will clear all holdings and orders and restore ₹1,00,000.00."
    );
    if (!confirmed) return;

    setIsResetting(true);
    try {
      const res = await apiClient.post("/api/wallet/reset", { confirm: true });
      await refreshAccount();
      triggerRefresh();
      showToast(res.data.message || "Virtual portfolio reset to ₹1,00,000.00.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reset portfolio.", "error");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Virtual Wallet & Ledger</h1>
          <p className="page-subtitle">
            Simulated paper trading capital in integer paise. No real money is involved.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleResetPortfolio}
          disabled={isResetting}
        >
          {isResetting ? "Resetting..." : "Reset Virtual Portfolio"}
        </button>
      </div>

      <div className="row">
        <div className="col">
          <h3 className="title">Virtual Equity Wallet</h3>

          <div className="table">
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Available cash</p>
              <strong className="profit">{formatINR(wallet?.available)}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Reserved margin</p>
              <strong>{formatINR(wallet?.reserved)}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Total wallet balance</p>
              <strong>{formatINR(wallet?.balance)}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Realized P&L</p>
              <strong className={(wallet?.realizedPnl || 0) >= 0 ? "profit" : "loss"}>
                {formatINR(wallet?.realizedPnl)}
              </strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Initial virtual grant</p>
              <strong>{wallet?.initialGrantIssued ? "₹1,00,000.00 (Issued)" : "Pending"}</strong>
            </div>
          </div>
        </div>

        <div className="col">
          <h3 className="title">Recent Wallet Ledger</h3>
          {loadingTx ? (
            <div className="skeleton" style={{ height: "160px" }} />
          ) : failed ? (
            <div role="alert">Could not load ledger. <button className="btn btn-outline" onClick={fetchTransactions}>Retry</button></div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <p>No wallet transactions recorded yet.</p>
            </div>
          ) : (
            <div className="order-table">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td><strong>{tx.type}</strong></td>
                      <td>{tx.description || tx.symbol || "-"}</td>
                      <td>{formatINR(tx.amount)}</td>
                      <td>{formatINR(tx.balanceAfter)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Funds;
