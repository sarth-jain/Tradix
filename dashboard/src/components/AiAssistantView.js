import React, { useEffect, useState } from "react";
import apiClient from "../api/client";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

const QUICK_PROMPTS = [
  "Explain P/E ratio in simple terms",
  "Difference between Market and Limit orders",
  "Summarize my portfolio allocation and risk",
  "Explain realized vs unrealized P&L",
  "Show current demo market movers",
];

const AiAssistantView = () => {
  const [aiStatus, setAiStatus] = useState({
    mode: "demo",
    provider: "tradix-demo",
    disclaimer:
      "Educational Purpose Only: Tradix AI explains financial concepts and summarizes simulated portfolio data. It does not offer investment advice or price predictions.",
  });
  const [includePortfolio, setIncludePortfolio] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      mode: "demo",
      content:
        "Hello! I'm Tradix AI. Ask me about stock market terms, order types, diversification, or your simulated portfolio metrics.",
      factualContext: null,
    },
  ]);
  const [isSending, setIsSending] = useState(false);

  const { preferences, updateUserPreferences } = useTheme();
  const { showToast } = useToast();
  const hasConsent = Boolean(preferences?.aiPortfolioConsent);

  useEffect(() => {
    apiClient
      .get("/api/ai/status")
      .then((res) => {
        setAiStatus(res.data);
        if (res.data.aiPortfolioConsent) {
          setIncludePortfolio(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleConsent = async (checked) => {
    await updateUserPreferences({ aiPortfolioConsent: checked });
    setIncludePortfolio(checked);
    showToast(
      checked
        ? "Portfolio context sharing enabled for Tradix AI."
        : "Portfolio context sharing disabled.",
      "info"
    );
  };

  const sendPrompt = async (promptText) => {
    const trimmed = String(promptText || "").trim();
    if (!trimmed || isSending) return;

    const wantsPortfolio = includePortfolio && hasConsent;
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    try {
      const res = await apiClient.post("/api/ai/chat", {
        message: trimmed,
        includePortfolio: wantsPortfolio,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          mode: res.data.mode,
          fallbackReason: res.data.fallbackReason,
          content: res.data.reply,
          factualContext: res.data.factualContext,
        },
      ]);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to get response from Tradix AI.";
      showToast(msg, "error");
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          mode: "error",
          content: msg,
          factualContext: null,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tradix AI Assistant</h1>
          <p className="page-subtitle">
            Financial concept explainer and simulated portfolio summary assistant.
          </p>
        </div>
        <span className="demo-chip">
          {aiStatus.mode === "live"
            ? `Live AI (${aiStatus.provider})`
            : "Demo Educational Mode"}
        </span>
      </div>

      <div
        className="card"
        style={{
          marginBottom: "16px",
          borderLeft: "4px solid var(--warning)",
          fontSize: "13px",
          color: "var(--text-secondary)",
        }}
      >
        <strong>Disclaimer:</strong> {aiStatus.disclaimer}
      </div>

      <div
        className="card"
        style={{
          marginBottom: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: "14px" }}>
            Consent: Share Simulated Portfolio Context
          </div>
          <div style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
            Required before Tradix AI reads your holdings, balance, or concentration metrics.
          </div>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13.5px" }}>
          <input
            type="checkbox"
            checked={hasConsent}
            onChange={(e) => handleToggleConsent(e.target.checked)}
          />
          <span>{hasConsent ? "Consent Granted" : "Consent Disabled"}</span>
        </label>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            className="btn btn-outline"
            style={{ fontSize: "12px" }}
            disabled={isSending}
            onClick={() => sendPrompt(qp)}
          >
            {qp}
          </button>
        ))}
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            maxHeight: "420px",
            overflowY: "auto",
            marginBottom: "16px",
            paddingRight: "4px",
          }}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "85%",
                padding: "12px 15px",
                borderRadius: "12px",
                backgroundColor:
                  m.role === "user" ? "var(--accent-secondary)" : "var(--bg-elevated)",
                color: m.role === "user" ? "#ffffff" : "var(--text-primary)",
                border: m.role === "user" ? "none" : "1px solid var(--border-color)",
                whiteSpace: "pre-line",
                fontSize: "13.5px",
                lineHeight: "1.55",
              }}
            >
              {m.role === "assistant" && m.mode && (
                <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px", fontWeight: 600 }}>
                  {m.mode === "error"
                    ? "Notice"
                    : m.mode === "demo"
                    ? "AI Explanation (Demo Mode)"
                    : `AI Explanation (${m.mode})`}
                </div>
              )}

              <div>{m.content}</div>

              {m.fallbackReason && (
                <div style={{ fontSize: "11.5px", color: "var(--warning)", marginTop: "6px" }}>
                  {m.fallbackReason}
                </div>
              )}

              {m.factualContext && (
                <details style={{ marginTop: "10px", fontSize: "12px", color: "var(--text-muted)" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600 }}>
                    Factual Context Used (Separate from AI text)
                  </summary>
                  <div style={{ marginTop: "6px" }}>
                    <div>Source: {m.factualContext.marketContext?.dataSource}</div>
                    <div>
                      Portfolio Included:{" "}
                      {m.factualContext.portfolioIncluded ? "Yes (Consented)" : "No"}
                    </div>
                    {m.factualContext.portfolioSummary && (
                      <div>
                        Account Value: ₹
                        {m.factualContext.portfolioSummary.totalAccountValue.toLocaleString("en-IN")}{" "}
                        · Invested: ₹
                        {m.factualContext.portfolioSummary.totalInvested.toLocaleString("en-IN")}
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          ))}

          {isSending && (
            <div className="skeleton" style={{ height: "54px", width: "60%" }} />
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
        >
          <input
            type="text"
            className="input-field"
            style={{ flex: "1 1 260px" }}
            placeholder="Ask a financial question (e.g. What is CAGR? or Summarize my portfolio)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            disabled={isSending}
          />
          <button type="submit" className="btn btn-green" disabled={isSending || !input.trim()}>
            {isSending ? "Thinking..." : "Ask Tradix AI"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiAssistantView;
