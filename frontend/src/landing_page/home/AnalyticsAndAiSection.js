import React from "react";
import { Link } from "react-router-dom";

function AnalyticsAndAiSection() {
  return (
    <section className="container py-5">
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="tradix-card p-4 p-lg-5 h-100">
            <span
              className="tradix-badge mb-3"
              style={{
                backgroundColor: "rgba(59, 130, 246, 0.14)",
                borderColor: "rgba(59, 130, 246, 0.3)",
                color: "var(--accent-secondary)",
              }}
            >
              Portfolio Analytics
            </span>
            <h3 className="fw-bold mb-3">Understand your risk, not just your returns</h3>
            <p style={{ color: "var(--text-secondary)" }}>
              Every chart and metric in Tradix is computed directly from your stored orders,
              holdings, and transaction ledger—never static mock numbers.
            </p>
            <ul className="list-unstyled d-flex flex-column gap-2 mt-3 mb-4">
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Realized vs unrealized profit and loss breakdown
              </li>
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Sector & single-stock concentration alerts
              </li>
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Interactive SIP, CAGR, brokerage, and P&L calculators
              </li>
            </ul>
            <Link to="/product" className="tradix-btn-outline">
              Explore Platform Tools
            </Link>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="tradix-card p-4 p-lg-5 h-100">
            <span className="tradix-badge mb-3">Tradix AI & Financial Education</span>
            <h3 className="fw-bold mb-3">Learn market concepts with transparent AI guidance</h3>
            <p style={{ color: "var(--text-secondary)" }}>
              Ask Tradix AI to explain financial terms like P/E ratios, limit orders, or portfolio
              diversification—or request a plain-English summary of your own virtual portfolio after
              explicit consent.
            </p>
            <ul className="list-unstyled d-flex flex-column gap-2 mt-3 mb-4">
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Clearly separates factual portfolio figures from AI explanations
              </li>
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Never exposes API keys or fabricates stock prices
              </li>
              <li>
                <i className="fa-solid fa-check me-2" style={{ color: "var(--accent-primary)" }}></i>
                Educational explanations only—no buy/sell tips or price predictions
              </li>
            </ul>
            <Link to="/signup" className="tradix-btn-primary">
              Try Tradix Workspace
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsAndAiSection;
