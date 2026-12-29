import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MenuOutlined,
  LightModeOutlined,
  DarkModeOutlined,
} from "@mui/icons-material";

import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const TopBar = ({ onToggleSidebar }) => {
  const [indices, setIndices] = useState([
    { symbol: "NIFTY 50", price: 24180.8, changePercent: 0.42, isDown: false },
    { symbol: "SENSEX", price: 79486.3, changePercent: 0.35, isDown: false },
  ]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { user, wallet, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get("/api/market/indices")
      .then((res) => {
        const list = (res.data.indices || []).filter(
          (i) => i.symbol === "NIFTY 50" || i.symbol === "SENSEX"
        );
        if (list.length > 0) {
          setIndices(list);
        }
      })
      .catch(() => {});
  }, []);

  const initials = (user?.name || "TX")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  const displayName = (user?.name || "TRADER").split(" ")[0];
  const available = Number(wallet?.available ?? 100000).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <header className="topbar-container">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <MenuOutlined fontSize="small" />
        </button>

        <div className="indices-container">
          {indices.map((idx) => (
            <div className="index-pill" key={idx.symbol}>
              <p className="index">{idx.symbol}</p>
              <p className="index-points">
                {Number(idx.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
              <span
                style={{
                  color: idx.isDown ? "var(--danger)" : "var(--accent-primary)",
                  fontWeight: 600,
                }}
              >
                {idx.changePercent >= 0 ? "+" : ""}
                {idx.changePercent}%
              </span>
            </div>
          ))}
          <span className="demo-chip" title="Simulated market data feed">
            Demo Feed
          </span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="wallet-pill" title="Available virtual trading balance">
          Avail: ₹{available}
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <LightModeOutlined fontSize="small" />
          ) : (
            <DarkModeOutlined fontSize="small" />
          )}
        </button>

        <div
          className="profile"
          onClick={() => setIsDropdownOpen((prev) => !prev)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setIsDropdownOpen((prev) => !prev);
          }}
        >
          <div className="avatar">{initials}</div>
          <p className="username">{displayName}</p>
        </div>

        {isDropdownOpen && (
          <div className="profile-dropdown">
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false);
                navigate("/settings");
              }}
            >
              Profile & Settings
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false);
                navigate("/funds");
              }}
            >
              Virtual Wallet
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false);
                logout();
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
