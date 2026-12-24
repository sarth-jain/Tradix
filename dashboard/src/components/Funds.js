import React, { useEffect, useState } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Funds = () => {
  const { wallet, refreshAccount } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);

  useEffect(() => {
    refreshAccount();
    apiClient
      .get("/api/wallet/transactions?limit=15")
      .then((res) => {
        setTransactions(res.data.transactions || []);
      })
      .catch(() => {
        setTransactions([]);
      })
      .finally(() => setLoadingTx(false));
  }, [refreshAccount]);

  return (
    <>
      <div className="funds">
        <p>Simulated Paper Trading Wallet — All funds are virtual (INR)</p>
      </div>

      <div className="row">
        <div className="col">
          <span>
            <p>Virtual Equity Wallet</p>
          </span>

          <div className="table">
            <div className="data">
              <p>Available cash</p>
              <p className="imp colored">{formatINR(wallet?.available)}</p>
            </div>
            <div className="data">
              <p>Reserved margin</p>
              <p className="imp">{formatINR(wallet?.reserved)}</p>
            </div>
            <div className="data">
              <p>Total wallet balance</p>
              <p className="imp">{formatINR(wallet?.balance)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Realized P&L</p>
              <p className={(wallet?.realizedPnl || 0) >= 0 ? "profit" : "loss"}>
                {formatINR(wallet?.realizedPnl)}
              </p>
            </div>
            <div className="data">
              <p>Initial virtual grant</p>
              <p>{wallet?.initialGrantIssued ? "₹1,00,000.00 (Issued)" : "Pending"}</p>
            </div>
          </div>
        </div>

        <div className="col">
          <span>
            <p>Recent Wallet Ledger</p>
          </span>
          {loadingTx ? (
            <p style={{ fontSize: "13px", color: "#64748B" }}>Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#64748B" }}>No wallet transactions recorded yet.</p>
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
                      <td>{tx.type}</td>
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
    </>
  );
};

export default Funds;
