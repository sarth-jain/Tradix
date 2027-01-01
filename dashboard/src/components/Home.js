import React from "react";

import Dashboard from "./Dashboard";
import AuthGate from "./AuthGate";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { isAuthenticated, isLoading, offline, refreshAccount } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "var(--bg-primary)",
          color: "var(--text-muted)",
          fontSize: "14px",
        }}
      >
        Loading your Tradix workspace...
      </div>
    );
  }

  if (offline) return <main className="card" role="alert">
    <h2>Unable to refresh your account</h2>
    <button className="btn btn-green" onClick={refreshAccount}>Reconnect</button>
  </main>;

  if (!isAuthenticated) {
    return <AuthGate />;
  }

  return <Dashboard />;
};

export default Home;
