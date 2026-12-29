import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="tradix-footer mt-5 py-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <img
              src="media/images/logo.svg"
              style={{ height: "28px", width: "auto" }}
              alt="Tradix logo"
            />
            <p className="mt-3 mb-2" style={{ fontSize: "0.92rem", color: "var(--text-muted)" }}>
              Trade smarter. Invest confidently.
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
