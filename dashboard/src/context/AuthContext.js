import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

function extractTokenFromHash() {
  const hash = window.location.hash || "";
  if (!hash.startsWith("#")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const token = params.get("token");
  if (token) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  return token;
}

export const AuthProvider = ({ children }) => {
  const [offline, setOffline] = useState(false);
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAccount = useCallback(async () => {
    setOffline(false);
    const hashToken = extractTokenFromHash();
    if (hashToken) {
      localStorage.setItem("tradixToken", hashToken);
    }

    const token = localStorage.getItem("tradixToken");
    if (!token) {
      setUser(null);
      setWallet(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await apiClient.get("/api/auth/me");
      setUser(res.data.user);
      setWallet(res.data.wallet);
      localStorage.setItem("tradixUser", JSON.stringify(res.data.user));
    } catch (err) {
      if (![401, 404].includes(err.response?.status)) {
        setOffline(true);
        return;
      }
      localStorage.removeItem("tradixToken");
      localStorage.removeItem("tradixUser");
      setUser(null);
      setWallet(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
    const handleUnauthorized = () => {
      setUser(null);
      setWallet(null);
    };
    window.addEventListener("tradix:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("tradix:unauthorized", handleUnauthorized);
  }, [loadAccount]);

  const login = async (email, password) => {
    const res = await apiClient.post("/api/auth/login", { email, password });
    localStorage.setItem("tradixToken", res.data.token);
    localStorage.setItem("tradixUser", JSON.stringify(res.data.user));
    setUser(res.data.user);
    setWallet(res.data.wallet);
    return res.data;
  };

  const register = async (formData) => {
    const res = await apiClient.post("/api/auth/register", formData);
    localStorage.setItem("tradixToken", res.data.token);
    localStorage.setItem("tradixUser", JSON.stringify(res.data.user));
    setUser(res.data.user);
    setWallet(res.data.wallet);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("tradixToken");
    localStorage.removeItem("tradixUser");
    setUser(null);
    setWallet(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        isAuthenticated: Boolean(user),
        isLoading,
        offline,
        login,
        register,
        logout,
        refreshAccount: loadAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
