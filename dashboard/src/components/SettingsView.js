import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

const SettingsView = () => {
  const { user, logout } = useAuth();
  const { theme, preferences, updateUserPreferences } = useTheme();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async (partial, label) => {
    setSaving(true);
    await updateUserPreferences(partial);
    setSaving(false);
    showToast(`${label} saved.`, "success");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile & Settings</h1>
          <p className="page-subtitle">
            Manage your Tradix account profile and persistent dashboard preferences.
          </p>
        </div>
      </div>

      <div className="row">
        <div className="col">
          <h3 className="title">Account Profile</h3>
          <div className="table">
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Full Name</p>
              <strong>{user?.name}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Email</p>
              <strong>{user?.email}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>Phone</p>
              <strong>{user?.phone}</strong>
            </div>
            <div className="data">
              <p style={{ color: "var(--text-muted)" }}>PAN</p>
              <strong>{user?.pan}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-danger"
            style={{ marginTop: "16px" }}
            onClick={logout}
          >
            Sign Out
          </button>
        </div>

        <div className="col">
          <h3 className="title">Workspace Preferences</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", color: "var(--text-muted)", marginBottom: "6px" }}>
                Appearance Mode
              </label>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  disabled={saving}
                  className={`btn ${theme === "dark" ? "btn-blue" : "btn-outline"}`}
                  onClick={() => handleSave({ theme: "dark" }, "Dark theme")}
                >
                  Dark Mode
                </button>
                <button
                  type="button"
                  disabled={saving}
                  className={`btn ${theme === "light" ? "btn-blue" : "btn-outline"}`}
                  onClick={() => handleSave({ theme: "light" }, "Light theme")}
                >
                  Light Mode
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", color: "var(--text-muted)", marginBottom: "6px" }}>
                Default Order Type
              </label>
              <select
                className="input-field"
                value={preferences.defaultOrderType || "MARKET"}
                onChange={(e) =>
                  handleSave({ defaultOrderType: e.target.value }, "Default order type")
                }
                disabled={saving}
              >
                <option value="MARKET">MARKET</option>
                <option value="LIMIT">LIMIT</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: "14px" }}>
                  Tradix AI Portfolio Context Consent
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  Allow sending your holdings summary to Tradix AI when you ask portfolio questions.
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(preferences.aiPortfolioConsent)}
                onChange={(e) =>
                  handleSave({ aiPortfolioConsent: e.target.checked }, "AI consent preference")
                }
                disabled={saving}
                aria-label="Tradix AI portfolio consent"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
