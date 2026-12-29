import React from "react";
import { Link } from "react-router-dom";

function Brokerage() {
  return (
    <div className="container pb-5">
      <div className="tradix-card p-4 p-lg-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-8">
            <h3 className="fw-bold mb-3">Simulated Order Execution Rules</h3>
            <ul className="d-flex flex-column gap-2 mb-0" style={{ color: "var(--text-secondary)" }}>
              <li>
                <strong>Market Orders:</strong> Execute immediately against the current demo market
                quote resolved on the server.
              </li>
              <li>
                <strong>Limit Buy Orders:</strong> Fill immediately if limit price ≥ market price;
                otherwise stay <code>PENDING</code> and reserve cash in <code>reservedPaise</code>.
              </li>
              <li>
                <strong>Limit Sell Orders:</strong> Fill immediately if limit price ≤ market price;
                otherwise stay <code>PENDING</code> and lock shares in <code>reservedQty</code>.
              </li>
              <li>
                <strong>Idempotency Control:</strong> Duplicate requests with the same idempotency
                key replay the original order instead of executing twice.
              </li>
              <li>
                <strong>Portfolio Reset:</strong> Available anytime inside the dashboard with
                explicit confirmation to restore ₹1,00,000.00.
              </li>
            </ul>
          </div>
          <div className="col-lg-4 text-lg-end">
            <Link to="/signup" className="tradix-btn-primary">
              Start Practicing Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Brokerage;
