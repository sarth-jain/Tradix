import React from "react";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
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
          color: "#64748B",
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

  return (
    <>
      <TopBar />
      <Dashboard />
    </>
  );
};

export default Home;