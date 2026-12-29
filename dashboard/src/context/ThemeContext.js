import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import apiClient from "../api/client";
import { useAuth } from "./AuthContext";

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("tradixTheme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  });
  const [preferences, setPreferences] = useState({
    theme: "dark",
    defaultOrderType: "MARKET",
    aiPortfolioConsent: false,
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tradixTheme", theme);
  }, [theme]);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiClient
      .get("/api/preferences")
      .then((res) => {
        const prefs = res.data.preferences;
        if (prefs) {
          setPreferences(prefs);
          if (prefs.theme === "dark" || prefs.theme === "light") {
            setTheme(prefs.theme);
          }
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const updateUserPreferences = useCallback(
    async (partial) => {
      if (partial.theme === "dark" || partial.theme === "light") {
        setTheme(partial.theme);
      }
      setPreferences((prev) => ({ ...prev, ...partial }));

      if (isAuthenticated) {
        try {
          const res = await apiClient.put("/api/preferences", partial);
          if (res.data.preferences) {
            setPreferences(res.data.preferences);
          }
        } catch {
          // Local storage remains updated even if network save fails transiently
        }
      }
    },
    [isAuthenticated]
  );

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    updateUserPreferences({ theme: next });
  }, [theme, updateUserPreferences]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        preferences,
        toggleTheme,
        updateUserPreferences,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
