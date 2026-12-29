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
            <img src="logo.svg" style={{ width: "110px" }} alt="Tradix logo" />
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
