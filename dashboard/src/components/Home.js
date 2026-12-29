import React from "react";

import Dashboard from "./Dashboard";
import AuthGate from "./AuthGate";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { isAuthenticated, isLoading } = useAuth();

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

  if (!isAuthenticated) {
    return <AuthGate />;
  }

  return <Dashboard />;
};

export default Home;
