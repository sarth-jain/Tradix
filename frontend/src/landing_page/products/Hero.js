import React from "react";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <div className="container py-5 text-center border-bottom" style={{ borderColor: "var(--border-color)" }}>
      <span className="tradix-badge mb-2">Tradix Platform</span>
      <h1 className="fw-bold mt-2">Intelligent Trading & Analytics Suite</h1>
      <p className="text-muted mx-auto mt-3 mb-4" style={{ maxWidth: "620px" }}>
        Explore the integrated modules inside Tradix—from atomic paper trading and portfolio
        analytics to market screening and financial education.
      </p>
      <Link to="/signup" className="tradix-btn-primary">
        Open Free Simulated Account
      </Link>
    </div>
  );
}

export default Hero;
