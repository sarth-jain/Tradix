import React, { useState, useContext, useEffect } from "react";

import { Tooltip, Grow } from "@mui/material";

import {
  BarChartOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  MoreHoriz,
} from "@mui/icons-material";

import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { watchlist as fallbackWatchlist } from "../data/data";
import { DoughnutChart } from "./DoughnoutChart";

const WatchList = () => {
  const [stocks, setStocks] = useState(fallbackWatchlist);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDemoFeed, setIsDemoFeed] = useState(true);

  useEffect(() => {
    apiClient
      .get("/api/market/stocks?limit=25")
      .then((res) => {
        const items = (res.data.stocks || []).map((s) => ({
          name: s.symbol,
          fullName: s.name,
          price: s.price,
          percent: `${s.changePercent >= 0 ? "+" : ""}${s.changePercent}%`,
          isDown: s.isDown,
        }));
        if (items.length > 0) {
          setStocks(items);
          setIsDemoFeed(Boolean(res.data.isDemoData));
        }
      })
      .catch(() => {
        setStocks(fallbackWatchlist);
      });
  }, []);

  const filteredStocks = stocks.filter((s) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.fullName && s.fullName.toLowerCase().includes(q))
    );
  });

  const chartSlice = filteredStocks.slice(0, 6);
  const data = {
    labels: chartSlice.map((s) => s.name),
    datasets: [
      {
        label: "Price",
        data: chartSlice.map((s) => s.price),
        backgroundColor: [
          "rgba(59, 130, 246, 0.6)",
          "rgba(16, 185, 129, 0.6)",
          "rgba(245, 158, 11, 0.6)",
          "rgba(139, 92, 246, 0.6)",
          "rgba(239, 68, 68, 0.6)",
          "rgba(20, 184, 166, 0.6)",
        ],
        borderColor: [
          "rgba(59, 130, 246, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(245, 158, 11, 1)",
          "rgba(139, 92, 246, 1)",
          "rgba(239, 68, 68, 1)",
          "rgba(20, 184, 166, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search NSE stocks eg: INFY, RELIANCE, TCS"
          className="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <span className="counts">
          {filteredStocks.length} / {stocks.length}
        </span>
      </div>

      {isDemoFeed && (
        <div style={{ padding: "4px 4px 8px", fontSize: "11px", color: "var(--text-muted)", borderBottom: "1px solid var(--border-color)" }}>
          Demo Market Feed (Simulated Quotes)
        </div>
      )}

      <ul className="list">
        {filteredStocks.map((stock) => (
          <WatchListItem stock={stock} key={stock.name} />
        ))}
      </ul>

      {chartSlice.length > 0 && <DoughnutChart data={data} />}
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <p className={stock.isDown ? "down" : "up"}>{stock.name}</p>
        <div className="itemInfo">
          <span className="percent">{stock.percent}</span>
          {stock.isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className="price">{stock.price}</span>
        </div>
      </div>
      {showWatchlistActions && <WatchListActions uid={stock.name} price={stock.price} />}
    </li>
  );
};

const WatchListActions = ({ uid, price }) => {
  const generalContext = useContext(GeneralContext);

  return (
    <span className="actions">
      <span>
        <Tooltip title="Buy (B)" placement="top" arrow TransitionComponent={Grow}>
          <button
            className="buy"
            onClick={() => generalContext.openOrderWindow(uid, "BUY", price)}
          >
            Buy
          </button>
        </Tooltip>
        <Tooltip title="Sell (S)" placement="top" arrow TransitionComponent={Grow}>
          <button
            className="sell"
            onClick={() => generalContext.openOrderWindow(uid, "SELL", price)}
          >
            Sell
          </button>
        </Tooltip>
        <Tooltip title="Analytics (A)" placement="top" arrow TransitionComponent={Grow}>
          <button className="action">
            <BarChartOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="More" placement="top" arrow TransitionComponent={Grow}>
          <button className="action">
            <MoreHoriz className="icon" />
          </button>
        </Tooltip>
      </span>
    </span>
  );
};
