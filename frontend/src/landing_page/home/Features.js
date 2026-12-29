import React from "react";

const FEATURES = [
  {
    icon: "fa-solid fa-bolt",
    color: "#10B981",
    bg: "rgba(16, 185, 129, 0.14)",
    title: "Atomic Paper Trading Engine",
    description:
      "Execute simulated market and limit orders with server-side price validation, balance checks, and idempotency protection.",
  },
  {
    icon: "fa-solid fa-chart-pie",
    color: "#3B82F6",
    bg: "rgba(59, 130, 246, 0.14)",
    title: "Portfolio Analytics",
    description:
      "Track weighted-average cost basis, realized vs unrealized P&L, sector allocation, and concentration insights.",
  },
  {
    icon: "fa-solid fa-magnifying-glass-chart",
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.14)",
    title: "Market Explorer & Screener",
    description:
      "Search Indian equities by symbol, sector, P/E ratio, and market capitalization with interactive historical charts.",
  },
  {
    icon: "fa-solid fa-bell",
    color: "#8B5CF6",
    bg: "rgba(139, 92, 246, 0.14)",
    title: "Smart Price Alerts",
    description:
      "Configure target price conditions above or below market thresholds with duplicate-safe in-app alert evaluation.",
  },
  {
    icon: "fa-solid fa-book-open",
    color: "#06B6D4",
    bg: "rgba(6, 182, 212, 0.14)",
    title: "Personal Trading Journal",
    description:
      "Document trade rationale, strategy tags, outcomes, and win-rate metrics linked directly to your simulated trades.",
  },
  {
    icon: "fa-solid fa-robot",
    color: "#10B981",
    bg: "rgba(16, 185, 129, 0.14)",
    title: "Tradix AI Assistant",
    description:
      "Understand stock market terminology, portfolio diversification concepts, and trading math with consent-gated AI guidance.",
  },
];

function Features() {
  return (
    <section className="container py-5">
      <div className="text-center mb-5">
        <span className="tradix-badge mb-2">Core Capabilities</span>
        <h2 className="fw-bold mt-2">Built like a modern fintech workspace</h2>
        <p className="mx-auto" style={{ maxWidth: "620px", color: "var(--text-muted)" }}>
          Every tool inside Tradix is engineered to help learners and aspiring traders practice
          disciplined decision-making without financial risk.
        </p>
      </div>

      <div className="row g-4">
        {FEATURES.map((feat) => (
          <div className="col-md-6 col-lg-4" key={feat.title}>
            <div className="tradix-card tradix-card-hover p-4 h-100">
              <div
                className="tradix-icon-box mb-3"
                style={{ backgroundColor: feat.bg, color: feat.color }}
              >
                <i className={feat.icon}></i>
              </div>
              <h5 className="fw-bold mb-2">{feat.title}</h5>
              <p className="mb-0" style={{ fontSize: "0.94rem", color: "var(--text-muted)" }}>
                {feat.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;
