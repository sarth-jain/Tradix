import React from "react";
import WatchList from "./Watchlist";
import Holdings from "./Holdings";

const PaperTradingView = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Paper Trading Terminal</h1>
          <p className="page-subtitle">
            Search NSE demo stocks, place simulated MARKET or LIMIT orders, and monitor holdings live.
          </p>
        </div>
      </div>

      <div className="split-grid">
        <WatchList />
        <div className="card">
          <Holdings compact />
        </div>
      </div>
    </div>
  );
};

export default PaperTradingView;
