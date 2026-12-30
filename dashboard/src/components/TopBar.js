import React, { useEffect, useState, useCallback, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  MenuOutlined,
  LightModeOutlined,
  DarkModeOutlined,
  NotificationsNoneOutlined,
} from "@mui/icons-material";

import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import GeneralContext from "./GeneralContext";

const TopBar = ({ onToggleSidebar }) => {
  const [indices, setIndices] = useState([
    { symbol: "NIFTY 50", price: 24180.8, changePercent: 0.42, isDown: false },
    { symbol: "SENSEX", price: 79486.3, changePercent: 0.35, isDown: false },
  ]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { user, wallet, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { portfolioVersion } = useContext(GeneralContext);
  const navigate = useNavigate();

  const loadNotifications = useCallback(() => {
    apiClient
      .get("/api/notifications")
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  }, []);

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

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, portfolioVersion]);

  const handleMarkRead = async (id) => {
    try {
      await apiClient.put(`/api/notifications/${id}/read`);
      loadNotifications();
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiClient.put("/api/notifications/read-all");
      loadNotifications();
    } catch {
      // ignore
    }
  };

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
          onClick={() => {
            setIsNotifOpen((prev) => !prev);
            setIsDropdownOpen(false);
            loadNotifications();
          }}
          aria-label="Notifications"
          title="Notifications"
          style={{ position: "relative" }}
        >
          <NotificationsNoneOutlined fontSize="small" />
          {unreadCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                backgroundColor: "var(--danger)",
                color: "#fff",
                fontSize: "10px",
                fontWeight: 700,
                minWidth: "16px",
                height: "16px",
                borderRadius: "999px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 4px",
              }}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {isNotifOpen && (
          <div
            className="card"
            style={{
              position: "absolute",
              right: "48px",
              top: "48px",
              width: "320px",
              maxWidth: "90vw",
              padding: "14px",
              zIndex: 1100,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <strong style={{ fontSize: "14px" }}>Notifications ({unreadCount} unread)</strong>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent-secondary)",
                    fontSize: "12px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "12px 0" }}>
                No notifications yet. Create a price alert to get notified.
              </p>
            ) : (
              <div style={{ maxHeight: "260px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
                {notifications.slice(0, 10).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && handleMarkRead(n.id)}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "8px",
                      backgroundColor: n.isRead ? "transparent" : "var(--bg-elevated)",
                      border: "1px solid var(--border-color)",
                      cursor: n.isRead ? "default" : "pointer",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px" }}>
                      <strong>{n.title}</strong>
                      {!n.isRead && (
                        <span style={{ color: "var(--accent-primary)", fontSize: "11px", fontWeight: 700 }}>
                          NEW
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                      {n.message}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: "100%", marginTop: "10px", fontSize: "12px" }}
              onClick={() => {
                setIsNotifOpen(false);
                navigate("/alerts");
              }}
            >
              Manage Price Alerts →
            </button>
          </div>
        )}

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
          onClick={() => {
            setIsDropdownOpen((prev) => !prev);
            setIsNotifOpen(false);
          }}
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
