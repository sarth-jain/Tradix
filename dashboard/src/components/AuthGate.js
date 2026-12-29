import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const AuthGate = () => {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    pan: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      if (isRegister) {
        await register(formData);
      } else {
        await login(formData.email, formData.password);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Authentication failed. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--bg-primary)",
        padding: "24px",
        position: "relative",
      }}
    >
      <button
        type="button"
        onClick={toggleTheme}
        className="icon-btn"
        style={{ position: "absolute", top: "20px", right: "20px", width: "auto", padding: "0 12px" }}
      >
        {theme === "dark" ? "Light Mode" : "Dark Mode"}
      </button>

      <div className="card" style={{ width: "100%", maxWidth: "420px", padding: "32px" }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <img src="logo.svg" alt="Tradix logo" style={{ width: "130px", marginBottom: "12px" }} />
          <h2 style={{ margin: "0 0 6px", fontSize: "20px" }}>
            {isRegister ? "Create your Tradix account" : "Sign in to Tradix Dashboard"}
          </h2>
          <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)" }}>
            {isRegister
              ? "Start paper trading with ₹1,00,000 virtual capital."
              : "Access your portfolio, holdings, and paper trading engine."}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.14)",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              color: "var(--danger)",
              padding: "10px 12px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "4px", color: "var(--text-secondary)" }}>
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  className="input-field"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                />
              </div>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "4px", color: "var(--text-secondary)" }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  className="input-field"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", marginBottom: "4px", color: "var(--text-secondary)" }}>
                  PAN Number
                </label>
                <input
                  type="text"
                  name="pan"
                  className="input-field"
                  value={formData.pan}
                  onChange={handleChange}
                  required
                  placeholder="ABCDE1234F"
                />
              </div>
            </>
          )}

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "13px", marginBottom: "4px", color: "var(--text-secondary)" }}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              className="input-field"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label style={{ display: "block", fontSize: "13px", marginBottom: "4px", color: "var(--text-secondary)" }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              className="input-field"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-green"
            style={{ width: "100%", padding: "11px" }}
          >
            {isSubmitting
              ? isRegister
                ? "Creating account..."
                : "Signing in..."
              : isRegister
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "13px", color: "var(--text-muted)", marginTop: "16px", marginBottom: 0 }}>
          {isRegister ? "Already have an account? " : "New to Tradix? "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent-secondary)",
              cursor: "pointer",
              fontWeight: 600,
              padding: 0,
            }}
          >
            {isRegister ? "Sign In" : "Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthGate;
