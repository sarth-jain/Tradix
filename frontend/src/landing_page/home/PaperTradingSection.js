import React from "react";
import { Link } from "react-router-dom";

const STEPS = [
  {
    step: "01",
    title: "Start with ₹1,00,000 Virtual Capital",
    detail:
      "Every newly registered user receives a one-time ₹1,00,000 virtual wallet balance tracked accurately in integer paise.",
  },
  {
    step: "02",
    title: "Place Market or Limit Orders",
    detail:
      "Submit BUY or SELL orders. Pending limit orders lock required cash or shares cleanly until filled or cancelled.",
  },
  {
    step: "03",
    title: "Track Weighted Cost & Ledger",
    detail:
      "Holdings recalculate weighted-average purchase prices automatically, while every credit, debit, and reservation is audited.",
  },
  {
    step: "04",
    title: "Reset & Iterate Anytime",
    detail:
      "Analyze realized and unrealized returns, review mistakes in your journal, and reset your virtual portfolio when ready.",
  },
];

function PaperTradingSection() {
  return (
    <section className="container py-5">
      <div className="tradix-card p-4 p-lg-5">
        <div className="row align-items-center g-4 mb-4">
          <div className="col-lg-8">
            <span className="tradix-badge mb-2">How Paper Trading Works</span>
            <h2 className="fw-bold mt-2 mb-2">Practice real order mechanics with zero financial exposure</h2>
            <p className="mb-0" style={{ color: "var(--text-muted)" }}>
              Tradix enforces realistic balance, share ownership, and concurrency rules so your
              simulated trades behave like a real trading engine.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end">
            <Link to="/signup" className="tradix-btn-primary">
              Claim Virtual Capital
            </Link>
          </div>
        </div>

        <div className="row g-3">
          {STEPS.map((item) => (
            <div className="col-md-6 col-lg-3" key={item.step}>
              <div
                className="p-3 rounded-3 h-100"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div
                  className="fw-bold mb-2"
                  style={{ color: "var(--accent-secondary)", fontSize: "0.85rem" }}
                >
                  STEP {item.step}
                </div>
                <h6 className="fw-bold mb-2">{item.title}</h6>
                <p className="mb-0" style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PaperTradingSection;
