import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="tradix-footer mt-5 py-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <span className="wordmark"><svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#48e0b4"/><path d="M8 24L15 16L20 21L28 11M20 11H28V19" stroke="#082820" strokeWidth="3" fill="none" strokeLinejoin="round"/></svg>Tradix</span>
            <p className="mt-3 mb-2" style={{ fontSize: "0.92rem", color: "var(--text-muted)" }}>
              Practice trading with virtual funds.
            </p>
            <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              © 2026 Tradix Platform. Built for financial education, simulated paper trading, and
              portfolio analytics.
            </p>
          </div>

          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="mb-3" style={{ fontSize: "0.95rem" }}>Platform</h6>
            <div className="d-flex flex-column">
              <Link to="/product">Features</Link>
              <Link to="/pricing">Simulated Rules</Link>
              <Link to="/about">About Tradix</Link>
              <Link to="/support">Help & Support</Link>
            </div>
          </div>

          <div className="col-lg-3 col-md-6 col-6">
            <h6 className="mb-3" style={{ fontSize: "0.95rem" }}>Account</h6>
            <div className="d-flex flex-column">
              <Link to="/signup">Create Free Account</Link>
              <Link to="/signup?mode=login">Sign In</Link>
              <a href={process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001"}>
                Trading Dashboard
              </a>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6 className="mb-3" style={{ fontSize: "0.95rem" }}>Educational Disclaimer</h6>
            <p style={{ fontSize: "0.82rem", lineHeight: "1.6", color: "var(--text-muted)" }}>
              Tradix uses virtual currency (₹1,00,000 simulated capital) and deterministic demo
              market quotes. It does not execute real-money brokerage orders or offer investment
              advice.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
