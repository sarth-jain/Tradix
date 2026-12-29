import React from "react";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <div className="container py-5">
      <div className="row py-4">
        <div className="col-lg-10 mx-auto text-center">
          <span className="tradix-badge mb-3">About Tradix</span>
          <h1 className="fs-2 fw-bold mt-2">
            Built to make stock market practice transparent, structured, and accessible.
          </h1>
        </div>
      </div>

      <div className="row g-4 mt-2 pt-4" style={{ borderTop: "1px solid var(--border-color)", lineHeight: "1.8" }}>
        <div className="col-md-6">
          <div className="tradix-card p-4 h-100">
            <h5 className="fw-bold mb-3">Why Tradix Exists</h5>
            <p className="mb-3">
              New investors often learn market mechanics by risking real capital too early. Tradix
              bridges that gap with an end-to-end simulated trading workspace powered by virtual INR
              and deterministic market feeds.
            </p>
            <p className="mb-0">
              From order placement and fund reservation to weighted-average cost tracking and
              portfolio analytics, every calculation reflects practical fintech engineering.
            </p>
          </div>
        </div>

        <div className="col-md-6">
          <div className="tradix-card p-4 h-100">
            <h5 className="fw-bold mb-3">Engineering Philosophy</h5>
            <p className="mb-3">
              Tradix is built on the MERN stack using integer-paise monetary accounting, atomic
              database guards, JWT-authenticated endpoints, and transparent separation between
              factual portfolio data and AI-generated educational explanations.
            </p>
            <p className="mb-0">
              Explore our{" "}
              <Link to="/product" style={{ color: "var(--accent-secondary)" }}>
                platform capabilities
              </Link>{" "}
              or{" "}
              <Link to="/signup" style={{ color: "var(--accent-primary)" }}>
                start a simulated account
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
