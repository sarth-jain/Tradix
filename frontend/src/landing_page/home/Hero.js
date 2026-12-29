import React, { useState } from "react";
import { Link } from "react-router-dom";

const PREVIEW_TABS = {
  overview: {
    label: "Portfolio Overview",
    badge: "Demo Workspace Preview",
    metrics: [
      { title: "Virtual Capital", value: "₹1,00,000.00", tone: "neutral" },
      { title: "Sample Equity Holding", value: "INFY · 4 Qty", tone: "accent" },
      { title: "Demo Order Status", value: "EXECUTED", tone: "profit" },
    ],
    description:
      "Track available virtual balance, reserved limit margins, weighted-average buy price, and real-time unrealized P&L in one workspace.",
  },
  trading: {
    label: "Paper Trading",
    badge: "Market & Limit Simulation",
    metrics: [
      { title: "Order Modes", value: "BUY / SELL", tone: "accent" },
      { title: "Execution Types", value: "MARKET / LIMIT", tone: "neutral" },
      { title: "Guardrails", value: "Atomic Balance Check", tone: "profit" },
    ],
    description:
      "Test strategies risk-free with atomic virtual wallet validation, idempotency protection, and instant order status tracking.",
  },
  analytics: {
    label: "Analytics & AI",
    badge: "Educational Insights",
    metrics: [
      { title: "Breakdowns", value: "Sector & Stock", tone: "accent" },
      { title: "Trade Journal", value: "Notes & Win Rate", tone: "neutral" },
      { title: "Tradix AI", value: "Concept Explainer", tone: "profit" },
    ],
    description:
      "Analyze concentration risk, review historical trades in your journal, and learn financial terminology with Tradix AI.",
  },
};

function Hero() {
  const [activeTab, setActiveTab] = useState("overview");
  const current = PREVIEW_TABS[activeTab];
  const dashboardUrl = process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

  return (
    <section className="container py-5">
      <div className="row align-items-center g-5 py-lg-4">
        <div className="col-lg-6">
          <span className="tradix-badge mb-3">
            <i className="fa-solid fa-shield-halved"></i>
            ₹1,00,000 Virtual Capital · Zero Real-Money Risk
          </span>

          <h1
            className="display-5 fw-bold mb-3"
            style={{ letterSpacing: "-0.02em", lineHeight: 1.15 }}
          >
            Trade smarter.{" "}
            <span style={{ color: "var(--accent-primary)" }}>
              Invest confidently.
            </span>
          </h1>

          <p className="lead mb-4" style={{ color: "var(--text-secondary)", fontSize: "1.08rem" }}>
            Tradix is an intelligent stock trading and portfolio analytics platform built for
            simulated NSE paper trading, financial analytics, market exploration, and AI-assisted
            financial education.
          </p>

          <div className="d-flex flex-wrap gap-3 mb-4">
            <Link to="/signup" className="tradix-btn-primary">
              Create Free Account
              <i className="fa-solid fa-arrow-right"></i>
            </Link>
            <Link to="/signup?mode=login" className="tradix-btn-outline">
              Login
            </Link>
            <a href={dashboardUrl} className="tradix-btn-outline">
              Open Dashboard
            </a>
          </div>

          <p className="mb-0" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            <i className="fa-solid fa-circle-info me-2"></i>
            All market quotes in demo mode are deterministic simulated feeds for educational practice.
          </p>
        </div>

        <div className="col-lg-6">
          <div className="tradix-card p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    backgroundColor: "var(--accent-primary)",
                    display: "inline-block",
                  }}
                ></span>
                <strong style={{ fontSize: "0.92rem" }}>Interactive Workspace Preview</strong>
              </div>
              <span
                style={{
                  fontSize: "0.75rem",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(59, 130, 246, 0.14)",
                  color: "var(--accent-secondary)",
                  fontWeight: 600,
                }}
              >
                {current.badge}
              </span>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-4">
              {Object.entries(PREVIEW_TABS).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  className={`preview-tab-btn ${activeTab === key ? "active" : ""}`}
                  onClick={() => setActiveTab(key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="row g-3 mb-3">
              {current.metrics.map((metric) => (
                <div className="col-sm-4" key={metric.title}>
                  <div
                    className="p-3 rounded-3"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      {metric.title}
                    </div>
                    <div
                      className="fw-bold mt-1"
                      style={{
                        fontSize: "0.95rem",
                        color:
                          metric.tone === "profit"
                            ? "var(--accent-primary)"
                            : metric.tone === "accent"
                            ? "var(--accent-secondary)"
                            : "var(--text-primary)",
                      }}
                    >
                      {metric.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mb-3" style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              {current.description}
            </p>

            <div
              className="p-3 rounded-3 d-flex justify-content-between align-items-center flex-wrap gap-2"
              style={{
                backgroundColor: "var(--bg-elevated)",
                border: "1px dashed var(--border-color)",
                fontSize: "0.84rem",
              }}
            >
              <span>Sample Feed: RELIANCE · TCS · HDFCBANK · INFY</span>
              <Link to="/signup" style={{ color: "var(--accent-primary)", fontWeight: 600, textDecoration: "none" }}>
                Try Live Simulation →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
