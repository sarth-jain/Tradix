import React from "react";
import { Link } from "react-router-dom";

function Hero({ query, onSearch }) {
  return (
    <section className="container-fluid py-5" id="supportHero">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h4 className="mb-0 text-white fw-bold">Tradix Help & Support</h4>
          <Link to="/pricing" className="text-decoration-none">
            Simulated Trading Rules →
          </Link>
        </div>

        <div className="row g-4 align-items-center">
          <div className="col-lg-7">
            <h1 className="fs-3 text-white fw-bold mb-3">
              Learn how paper trading, virtual wallets, and limit orders work
            </h1>
            <input
              type="search" value={query} onChange={e => onSearch(e.target.value)}
              placeholder="Search topics, e.g. wallet, limit, reset"
              aria-label="Help topic search"
            />
          </div>
          <div className="col-lg-5">
            <div className="p-4 rounded-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.45)" }}>
              <h5 className="text-white fw-bold mb-3">Quick Links</h5>
              <div className="d-flex flex-column gap-2">
                <Link to="/signup">Create a Free Simulated Account</Link>
                <Link to="/signup?mode=login">Login to Existing Account</Link>
                <Link to="/pricing">How Limit Orders Reserve Funds</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
