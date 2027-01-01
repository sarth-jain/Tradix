import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar navbar-expand-lg tradix-navbar py-3">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span className="wordmark"><svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#48e0b4"/><path d="M8 24L15 16L20 21L28 11M20 11H28V19" stroke="#082820" strokeWidth="3" fill="none" strokeLinejoin="round"/></svg>Tradix</span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#tradixNavbar"
          aria-controls="tradixNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
          style={{ color: "var(--text-primary)" }}
        >
          <i className="fa-solid fa-bars"></i>
        </button>

        <div className="collapse navbar-collapse" id="tradixNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-1">
            <li className="nav-item">
              <NavLink className="nav-link tradix-nav-link" to="/product">
                Platform
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tradix-nav-link" to="/pricing">
                Trading rules
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tradix-nav-link" to="/about">
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tradix-nav-link" to="/support">
                Support
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="tradix-btn-outline"
              style={{ padding: "0.52rem 0.85rem" }}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <i className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"}`}></i>
            </button>

            <Link
              to="/signup?mode=login"
              className="tradix-btn-outline"
              style={{ padding: "0.52rem 1rem", fontSize: "0.9rem" }}
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="tradix-btn-primary"
              style={{ padding: "0.52rem 1.15rem", fontSize: "0.9rem" }}
            >
              Get started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
