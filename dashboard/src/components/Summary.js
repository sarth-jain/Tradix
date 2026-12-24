import React, { useState, useEffect } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

const Summary = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const { user, wallet } = useAuth();

  useEffect(() => {
    apiClient.get("/api/holdings").then((res) => {
      setAllHoldings(res.data);
    });
  }, []);

  const firstName = (user?.name || "Trader").split(" ")[0];
  const availableBalance = wallet?.available ?? 100000;
  const reservedBalance = wallet?.reserved ?? 0;
  const totalBalance = wallet?.balance ?? 100000;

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
    totalInvestment > 0 ? ((pnl / totalInvestment) * 100).toFixed(2) : 0;
  const pnlClass = pnl >= 0 ? "profit" : "loss";

  return (
    <>
      <div className="username">
        <h6>Hi, {firstName}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Virtual Wallet (Equity)</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>₹{availableBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p>Available balance</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Reserved margin <span>₹{reservedBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>{" "}
            </p>
            <p>
              Total wallet <span>₹{totalBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({allHoldings.length})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={pnlClass}>
              {pnl >= 0 ? "+" : ""}
              {pnl.toFixed(2)}{" "}
              <small>
                {pnl >= 0 ? "+" : ""}
                {pnlPercent}%
              </small>{" "}
            </h3>
            <p>P&L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value <span>{currentValue.toFixed(2)}</span>{" "}
            </p>
            <p>
              Investment <span>{totalInvestment.toFixed(2)}</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;