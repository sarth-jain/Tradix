const { AI_API_KEY, AI_PROVIDER, AI_MODEL } = require("../config/env");
const analyticsService = require("./analyticsService");
const marketDataService = require("./marketDataService");

const EDUCATIONAL_DISCLAIMER =
  "Educational Purpose Only: Tradix AI explains financial concepts and summarizes your simulated portfolio data. It does not provide investment advice, stock recommendations, or price predictions.";

const CONCEPT_GLOSSARY = [
  {
    keywords: ["p/e", "pe ratio", "price to earnings", "price-to-earnings"],
    title: "Price-to-Earnings (P/E) Ratio",
    explanation:
      "The P/E ratio compares a company's share price to its earnings per share (EPS). A higher P/E can mean investors expect stronger future growth or that the stock is relatively expensive compared to peers in the same sector.",
  },
  {
    keywords: ["market order", "limit order", "order type", "limit"],
    title: "Market vs. Limit Orders",
    explanation:
      "A Market order executes immediately at the best available current price. A Limit order executes only at your specified price or better—giving you price control, though the order remains PENDING until the market reaches your target.",
  },
  {
    keywords: ["diversif", "concentration", "hhi", "allocation"],
    title: "Portfolio Diversification & Concentration Risk",
    explanation:
      "Diversification spreads capital across multiple stocks and sectors so a downturn in a single company or industry has less impact on total returns. In Tradix, concentration risk is measured using Top-1 holding weight and the Herfindahl-Hirschman Index (HHI).",
  },
  {
    keywords: ["cagr", "compound", "sip", "compounding"],
    title: "SIP, CAGR & Compounding",
    explanation:
      "CAGR (Compound Annual Growth Rate) measures smoothed annual returns over multiple years. SIPs invest a fixed amount periodically to benefit from rupee-cost averaging and long-term compounding.",
  },
  {
    keywords: ["realized", "unrealized", "pnl", "p&l", "profit"],
    title: "Realized vs. Unrealized P&L",
    explanation:
      "Unrealized P&L reflects paper gains or losses on shares you currently hold based on latest prices. Realized P&L is locked in when you actually sell shares, calculated as (Sell Price - Weighted Average Buy Price) × Quantity sold.",
  },
  {
    keywords: ["risk", "volatility", "drawdown"],
    title: "Equity Investment Risks",
    explanation:
      "Stock investments carry market risk (broad index declines), sector risk, liquidity risk, and company-specific risk. Paper trading helps practice position sizing and risk management before committing real capital.",
  },
];

function buildFactualMarketContext() {
  const indices = marketDataService.getMarketIndices().indices.slice(0, 2);
  const topStocks = marketDataService.queryStocks({ limit: 5, sortBy: "marketCapCr", sortOrder: "desc" }).stocks;
  return {
    dataSource: "Tradix Demo Market Feed (Simulated)",
    indices: indices.map((i) => ({
      symbol: i.symbol,
      price: i.price,
      changePercent: i.changePercent,
    })),
    sampleStocks: topStocks.map((s) => ({
      symbol: s.symbol,
      sector: s.sector,
      price: s.price,
      changePercent: s.changePercent,
      peRatio: s.peRatio,
    })),
  };
}

function buildDemoExplanation(question, { portfolioContext, marketContext }) {
  const q = question.toLowerCase();

  if (
    q.includes("portfolio") ||
    q.includes("holding") ||
    q.includes("allocation") ||
    q.includes("my account") ||
    q.includes("summarize")
  ) {
    if (!portfolioContext) {
      return (
        "Portfolio context is currently disabled or not consented. Enable 'Share Portfolio Context' above if you would like me to summarize your virtual balance, holdings, sector allocation, and concentration risk.\n\n" +
        "In general, reviewing portfolio health involves checking available cash vs. invested capital, realized vs. unrealized P&L, and whether any single stock or sector exceeds 30–40% of your equity exposure."
      );
    }

    const s = portfolioContext.summary;
    const c = portfolioContext.concentration;
    const lines = [
      `Based on your simulated Tradix account data:`,
      `• Total Account Value: ₹${s.totalAccountValue.toLocaleString("en-IN")} (Available Cash: ₹${s.availableCash.toLocaleString("en-IN")}, Invested Capital: ₹${s.totalInvested.toLocaleString("en-IN")}).`,
      `• Returns: Unrealized P&L is ₹${s.unrealizedPnl.toLocaleString("en-IN")} (${s.unrealizedPnlPercent}%), and Realized P&L is ₹${s.realizedPnl.toLocaleString("en-IN")}.`,
    ];

    if (s.holdingsCount === 0) {
      lines.push(
        "• Holdings: You currently hold 0 stocks (100% virtual cash). You can start exploring NSE demo stocks in Markets or the Stock Screener."
      );
    } else {
      lines.push(
        `• Diversification & Concentration: You hold ${s.holdingsCount} stock(s) across ${s.sectorCount} sector(s). Concentration risk is ${c.riskLevel} (HHI: ${c.herfindahlIndex}, top stock ${c.topStockSymbol} at ${c.topStockWeightPercent}%).`
      );
      if (portfolioContext.bestPerformer) {
        lines.push(
          `• Top Performer: ${portfolioContext.bestPerformer.symbol} (${portfolioContext.bestPerformer.unrealizedPnlPercent}%).`
        );
      }
    }

    return lines.join("\n");
  }

  if (q.includes("market") || q.includes("nifty") || q.includes("sensex") || q.includes("mover")) {
    const idxText = marketContext.indices
      .map((i) => `${i.symbol}: ${i.price.toLocaleString("en-IN")} (${i.changePercent >= 0 ? "+" : ""}${i.changePercent}%)`)
      .join(" | ");
    const stkText = marketContext.sampleStocks
      .map((s) => `${s.symbol} (${s.sector}): ₹${s.price} (${s.changePercent >= 0 ? "+" : ""}${s.changePercent}%, P/E ${s.peRatio})`)
      .join("\n• ");

    return `From the ${marketContext.dataSource}:\n• Indices: ${idxText}\n• Large-Cap Snapshot:\n• ${stkText}\n\nNote: These are deterministic simulated demo figures for educational practice, not live exchange quotes.`;
  }

  for (const item of CONCEPT_GLOSSARY) {
    if (item.keywords.some((kw) => q.includes(kw))) {
      return `${item.title}\n\n${item.explanation}`;
    }
  }

  return (
    "I'm Tradix AI (Demo Educational Mode). I can help you with:\n" +
    "• Explaining stock market concepts (P/E ratio, market vs. limit orders, CAGR, SIP, diversification, realized vs. unrealized P&L).\n" +
    "• Summarizing your virtual portfolio allocation and concentration risk (when portfolio consent is enabled).\n" +
    "• Explaining figures from the Tradix Demo Market Feed.\n\n" +
    "Try asking: \"Explain P/E ratio\", \"Summarize my portfolio\", or \"What is concentration risk?\""
  );
}

async function callExternalProvider({ question, portfolioContext, marketContext }) {
  const systemPrompt = [
    "You are Tradix AI, a financial education assistant inside a simulated Indian paper-trading platform.",
    "Rules:",
    "1. Never give buy/sell recommendations, stock tips, or price predictions.",
    "2. Never fabricate market prices, company metrics, or news—only reference the provided factual JSON context.",
    "3. Keep explanations concise, accurate, and beginner-friendly.",
    "4. Always treat all figures as simulated/educational.",
  ].join(" ");

  const contextPayload = JSON.stringify({
    marketContext,
    ...(portfolioContext ? { portfolioContext } : {}),
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    if (AI_PROVIDER === "openai") {
      const model = AI_MODEL || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${AI_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Factual Context:\n${contextPayload}\n\nUser Question: ${question}` },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const json = await res.json();
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("Empty OpenAI response.");
      return text;
    }

    // Default: Gemini REST API
    const model = AI_MODEL || "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(AI_API_KEY)}`;

    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${systemPrompt}\n\nFactual Context:\n${contextPayload}\n\nUser Question: ${question}`,
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const json = await res.json();
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("Empty Gemini response.");
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

async function generateAiReply({ userId, question, includePortfolio }) {
  const marketContext = buildFactualMarketContext();
  let portfolioContext = null;

  if (includePortfolio) {
    const analytics = await analyticsService.getPortfolioAnalytics(userId);
    portfolioContext = {
      summary: analytics.summary,
      concentration: analytics.concentration,
      sectorAllocation: analytics.sectorAllocation,
      bestPerformer: analytics.bestPerformer,
      worstPerformer: analytics.worstPerformer,
    };
  }

  let mode = "demo";
  let reply;
  let fallbackReason = null;

  if (AI_API_KEY) {
    try {
      reply = await callExternalProvider({ question, portfolioContext, marketContext });
      mode = AI_PROVIDER === "openai" ? "openai" : "gemini";
    } catch (err) {
      fallbackReason = "Live AI provider unreachable; using deterministic Demo Educational Mode.";
      reply = buildDemoExplanation(question, { portfolioContext, marketContext });
      mode = "demo";
    }
  } else {
    reply = buildDemoExplanation(question, { portfolioContext, marketContext });
  }

  return {
    mode,
    fallbackReason,
    reply,
    factualContext: {
      marketContext,
      portfolioIncluded: Boolean(portfolioContext),
      portfolioSummary: portfolioContext ? portfolioContext.summary : null,
    },
    disclaimer: EDUCATIONAL_DISCLAIMER,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  EDUCATIONAL_DISCLAIMER,
  generateAiReply,
};
