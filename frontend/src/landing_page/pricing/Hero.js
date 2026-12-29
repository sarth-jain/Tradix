import React from "react";

function Hero() {
  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <span className="tradix-badge mb-2">Simulated Trading Rules</span>
        <h1 className="fw-bold mt-2">Virtual Capital & Paper Execution Model</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: "600px" }}>
          Tradix is 100% free to use with virtual funds—designed to mirror real-world equity trade
          accounting without real-money charges.
        </p>
      </div>

      <div className="row g-4 text-center">
        <div className="col-md-4">
          <div className="tradix-card p-4 h-100">
            <h2 className="fw-bold mb-2" style={{ color: "var(--accent-primary)" }}>₹1,00,000</h2>
            <h5 className="fw-bold">Starting Virtual Balance</h5>
            <p className="text-muted mb-0">
              Issued once per registered account in integer paise (`10,000,000` paise) for exact arithmetic.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="tradix-card p-4 h-100">
            <h2 className="fw-bold mb-2" style={{ color: "var(--accent-secondary)" }}>₹0</h2>
            <h5 className="fw-bold">Real Money Required</h5>
            <p className="text-muted mb-0">
              Zero real brokerage fees, zero payment gateways, and zero live exchange exposure.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="tradix-card p-4 h-100">
            <h2 className="fw-bold mb-2" style={{ color: "var(--accent-primary)" }}>Atomic</h2>
            <h5 className="fw-bold">Order & Margin Checks</h5>
            <p className="text-muted mb-0">
              Pending limit orders reserve cash/shares cleanly and release them on cancellation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
