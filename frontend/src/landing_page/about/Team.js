import React from "react";
import { Link } from "react-router-dom";

function Team() {
  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold">Creator</h2>
      </div>

      <div className="tradix-card p-4 p-lg-5">
        <div className="row align-items-center g-4">
          <div className="col-md-4 text-center">
            <div
              style={{
                width: "180px",
                height: "180px",
                borderRadius: "100%",
                background: "linear-gradient(135deg, #10B981, #3B82F6)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "3.2rem",
                fontWeight: "700",
                margin: "0 auto",
              }}
              aria-label="Sarth Jain"
            >
              SJ
            </div>
            <h4 className="mt-3 mb-1 fw-bold">Sarth Jain</h4>
            <p className="text-muted mb-0">Full-Stack Developer & Creator</p>
          </div>

          <div className="col-md-8" style={{ lineHeight: "1.8" }}>
            <p>
              Sarth designed and engineered Tradix as an intelligent stock trading simulation and
              portfolio analytics platform built on MongoDB, Express, React, and Node.js.
            </p>
            <p>
              The platform focuses on clean software architecture, reliable financial math, atomic
              order execution, responsive design, and clear educational explanations for retail
              learners.
            </p>
            <div className="d-flex gap-3 flex-wrap mt-3">
              <Link to="/" className="tradix-btn-outline" style={{ padding: "0.45rem 1rem", fontSize: "0.88rem" }}>
                Homepage
              </Link>
              <Link to="/product" className="tradix-btn-outline" style={{ padding: "0.45rem 1rem", fontSize: "0.88rem" }}>
                Platform Overview
              </Link>
              <Link to="/support" className="tradix-btn-outline" style={{ padding: "0.45rem 1rem", fontSize: "0.88rem" }}>
                Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Team;
