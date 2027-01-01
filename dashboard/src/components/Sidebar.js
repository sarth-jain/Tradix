import React from "react";
import { NavLink } from "react-router-dom";
import {
  DashboardOutlined,
  ShowChartOutlined,
  SwapHorizOutlined,
  PieChartOutlined,
  ReceiptLongOutlined,
  AccountBalanceWalletOutlined,
  BookmarkBorderOutlined,
  FilterAltOutlined,
  GridViewOutlined,
  NotificationsActiveOutlined,
  MenuBookOutlined,
  CalculateOutlined,
  SmartToyOutlined,
  SettingsOutlined,
  CloseOutlined,
} from "@mui/icons-material";

const NAV_GROUPS = [
  {
    label: "Core Workspace",
    items: [
      { to: "/", label: "Overview", icon: <DashboardOutlined />, end: true },
      { to: "/markets", label: "Markets", icon: <ShowChartOutlined /> },
      { to: "/trade", label: "Paper Trading", icon: <SwapHorizOutlined /> },
      { to: "/holdings", label: "Portfolio", icon: <PieChartOutlined /> },
      { to: "/orders", label: "Orders", icon: <ReceiptLongOutlined /> },
      { to: "/funds", label: "Wallet & Funds", icon: <AccountBalanceWalletOutlined /> },
    ],
  },
  {
    label: "Analytics & Tools",
    items: [
      { to: "/watchlists", label: "Watchlists", icon: <BookmarkBorderOutlined /> },
      { to: "/screener", label: "Stock Screener", icon: <FilterAltOutlined /> },
      { to: "/heatmap", label: "Market Heatmap", icon: <GridViewOutlined /> },
      { to: "/alerts", label: "Price Alerts", icon: <NotificationsActiveOutlined /> },
      { to: "/journal", label: "Trading Journal", icon: <MenuBookOutlined /> },
      { to: "/calculators", label: "Calculators", icon: <CalculateOutlined /> },
      { to: "/ai", label: "Tradix AI", icon: <SmartToyOutlined /> },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/settings", label: "Profile & Settings", icon: <SettingsOutlined /> },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Dashboard Navigation">
        <div className="sidebar-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span className="wordmark"><svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#48e0b4"/><path d="M8 24L15 16L20 21L28 11M20 11H28V19" stroke="#082820" strokeWidth="3" fill="none" strokeLinejoin="round"/></svg>Tradix</span>
            <span className="sidebar-badge">PAPER</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseOutlined fontSize="small" />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="sidebar-section-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
