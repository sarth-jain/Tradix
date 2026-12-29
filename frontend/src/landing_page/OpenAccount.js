import React from "react";
import { Link } from "react-router-dom";

function OpenAccount() {
  return (
    <section className="container py-5">
      <div className="tradix-card p-5 text-center">
        <h2 className="fw-bold mb-3">Ready to build trading discipline?</h2>
        <p className="mx-auto mb-4" style={{ maxWidth: "560px", color: "var(--text-muted)" }}>
          Open a free Tradix account, receive ₹1,00,000 in virtual capital, and practice market and
          limit orders with full portfolio analytics.
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link to="/signup" className="tradix-btn-primary">
            Create Free Account
          </Link>
          <Link to="/signup?mode=login" className="tradix-btn-outline">
            Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OpenAccount;
