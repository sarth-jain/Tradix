import React from "react";
import { Link } from "react-router-dom";
import Hero from "./Hero";

const MODULES = [
  {
    name: "Tradix Terminal",
    badge: "Paper Trading",
    description:
      "Execute simulated BUY and SELL orders (Market & Limit) with live demo quotes, atomic balance checks, and idempotency protection.",
  },
  {
    name: "Tradix Analytics",
    badge: "Portfolio Insights",
    description:
      "Review realized vs unrealized P&L, weighted-average purchase prices, sector allocation, and diversification metrics.",
  },
  {
    name: "Tradix Market Explorer",
    badge: "Demo Feed",
    description:
      "Search and filter NSE equities by sector, market cap, volume, and P/E ratio with interactive historical charts.",
  },
  {
    name: "Tradix Journal & Alerts",
    badge: "Discipline Tools",
    description:
      "Track trade entries, personal strategy notes, win rates, and target price alerts in one isolated workspace.",
  },
];

function ProductsPage() {
  return (
    <>
      <Hero />
      <div className="container py-5">
        <div className="row g-4">
          {MODULES.map((mod) => (
            <div className="col-md-6" key={mod.name}>
              <div className="tradix-card tradix-card-hover p-4 h-100">
                <span className="tradix-badge mb-3">{mod.badge}</span>
                <h4 className="fw-bold mb-2">{mod.name}</h4>
                <p className="text-muted mb-3">{mod.description}</p>
                <Link
                  to="/signup"
                  style={{ color: "var(--accent-secondary)", fontWeight: 600, textDecoration: "none" }}
                >
                  Try in Dashboard →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default ProductsPage;
