/**
 * Deterministic Demo Market Data Service for Indian Equities (NSE/BSE).
 * Never presents simulated/demo quotes as live real-time exchange feeds.
 * Designed as a clean, cached service boundary so a real provider can be swapped in later.
 */

const { AsyncLocalStorage } = require("node:async_hooks");
const previewQuotes = new AsyncLocalStorage();
const CACHE_TTL_MS = 15 * 1000;

const DEMO_INDICES = [
  {
    symbol: "NIFTY 50",
    name: "NIFTY 50",
    price: 24180.8,
    prevClose: 24079.6,
    change: 101.2,
    changePercent: 0.42,
  },
  {
    symbol: "SENSEX",
    name: "BSE SENSEX",
    price: 79486.3,
    prevClose: 79209.1,
    change: 277.2,
    changePercent: 0.35,
  },
  {
    symbol: "BANKNIFTY",
    name: "NIFTY BANK",
    price: 51842.4,
    prevClose: 51610.0,
    change: 232.4,
    changePercent: 0.45,
  },
  {
    symbol: "NIFTYIT",
    name: "NIFTY IT",
    price: 42310.15,
    prevClose: 42490.5,
    change: -180.35,
    changePercent: -0.42,
  },
];

const DEMO_STOCKS = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    exchange: "NSE",
    sector: "Energy",
    price: 1284.5,
    prevClose: 1266.25,
    volume: 8421500,
    marketCapCr: 1738200,
    peRatio: 26.4,
    dayHigh: 1291.0,
    dayLow: 1262.4,
    fiftyTwoWeekHigh: 1608.8,
    fiftyTwoWeekLow: 1193.0,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services Ltd.",
    exchange: "NSE",
    sector: "IT",
    price: 4125.8,
    prevClose: 4158.4,
    volume: 2145300,
    marketCapCr: 1492500,
    peRatio: 30.2,
    dayHigh: 4169.0,
    dayLow: 4102.1,
    fiftyTwoWeekHigh: 4592.25,
    fiftyTwoWeekLow: 3591.5,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    exchange: "NSE",
    sector: "Banking",
    price: 1742.3,
    prevClose: 1724.1,
    volume: 12350400,
    marketCapCr: 1326800,
    peRatio: 19.6,
    dayHigh: 1750.0,
    dayLow: 1718.5,
    fiftyTwoWeekHigh: 1880.0,
    fiftyTwoWeekLow: 1363.55,
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    exchange: "NSE",
    sector: "IT",
    price: 1892.45,
    prevClose: 1923.2,
    volume: 5912800,
    marketCapCr: 785400,
    peRatio: 28.5,
    dayHigh: 1926.0,
    dayLow: 1881.0,
    fiftyTwoWeekHigh: 1991.45,
    fiftyTwoWeekLow: 1358.35,
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd.",
    exchange: "NSE",
    sector: "Banking",
    price: 1296.75,
    prevClose: 1281.5,
    volume: 9821400,
    marketCapCr: 912400,
    peRatio: 19.8,
    dayHigh: 1304.2,
    dayLow: 1277.0,
    fiftyTwoWeekHigh: 1362.35,
    fiftyTwoWeekLow: 985.5,
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd.",
    exchange: "NSE",
    sector: "Telecom",
    price: 1624.1,
    prevClose: 1581.4,
    volume: 4610200,
    marketCapCr: 924500,
    peRatio: 54.1,
    dayHigh: 1632.0,
    dayLow: 1579.8,
    fiftyTwoWeekHigh: 1779.0,
    fiftyTwoWeekLow: 1002.0,
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    exchange: "NSE",
    sector: "Banking",
    price: 832.6,
    prevClose: 835.45,
    volume: 14210800,
    marketCapCr: 743100,
    peRatio: 10.9,
    dayHigh: 841.0,
    dayLow: 826.3,
    fiftyTwoWeekHigh: 912.0,
    fiftyTwoWeekLow: 600.65,
  },
  {
    symbol: "ITC",
    name: "ITC Ltd.",
    exchange: "NSE",
    sector: "FMCG",
    price: 478.9,
    prevClose: 475.1,
    volume: 11340600,
    marketCapCr: 598900,
    peRatio: 28.9,
    dayHigh: 482.5,
    dayLow: 473.2,
    fiftyTwoWeekHigh: 528.5,
    fiftyTwoWeekLow: 399.35,
  },
  {
    symbol: "HINDUNILVR",
    name: "Hindustan Unilever Ltd.",
    exchange: "NSE",
    sector: "FMCG",
    price: 2417.4,
    prevClose: 2412.3,
    volume: 1540300,
    marketCapCr: 568100,
    peRatio: 54.8,
    dayHigh: 2431.0,
    dayLow: 2398.0,
    fiftyTwoWeekHigh: 3035.0,
    fiftyTwoWeekLow: 2172.05,
  },
  {
    symbol: "LT",
    name: "Larsen & Toubro Ltd.",
    exchange: "NSE",
    sector: "Infrastructure",
    price: 3642.2,
    prevClose: 3598.7,
    volume: 1894500,
    marketCapCr: 500800,
    peRatio: 36.1,
    dayHigh: 3660.0,
    dayLow: 3585.0,
    fiftyTwoWeekHigh: 3963.5,
    fiftyTwoWeekLow: 3175.0,
  },
  {
    symbol: "BAJFINANCE",
    name: "Bajaj Finance Ltd.",
    exchange: "NSE",
    sector: "Finance",
    price: 6912.5,
    prevClose: 6978.0,
    volume: 1120400,
    marketCapCr: 428200,
    peRatio: 28.3,
    dayHigh: 7010.0,
    dayLow: 6880.0,
    fiftyTwoWeekHigh: 7829.0,
    fiftyTwoWeekLow: 6187.8,
  },
  {
    symbol: "MARUTI",
    name: "Maruti Suzuki India Ltd.",
    exchange: "NSE",
    sector: "Automobile",
    price: 11420.0,
    prevClose: 11295.0,
    volume: 425100,
    marketCapCr: 359100,
    peRatio: 24.7,
    dayHigh: 11480.0,
    dayLow: 11240.0,
    fiftyTwoWeekHigh: 13680.0,
    fiftyTwoWeekLow: 9832.0,
  },
  {
    symbol: "M&M",
    name: "Mahindra & Mahindra Ltd.",
    exchange: "NSE",
    sector: "Automobile",
    price: 2984.3,
    prevClose: 2992.8,
    volume: 2340100,
    marketCapCr: 371200,
    peRatio: 31.4,
    dayHigh: 3015.0,
    dayLow: 2965.0,
    fiftyTwoWeekHigh: 3222.0,
    fiftyTwoWeekLow: 1575.0,
  },
  {
    symbol: "WIPRO",
    name: "Wipro Ltd.",
    exchange: "NSE",
    sector: "IT",
    price: 296.75,
    prevClose: 294.1,
    volume: 8650200,
    marketCapCr: 310400,
    peRatio: 25.1,
    dayHigh: 299.4,
    dayLow: 292.8,
    fiftyTwoWeekHigh: 320.0,
    fiftyTwoWeekLow: 208.0,
  },
  {
    symbol: "SUNPHARMA",
    name: "Sun Pharmaceutical Industries Ltd.",
    exchange: "NSE",
    sector: "Pharma",
    price: 1812.6,
    prevClose: 1791.2,
    volume: 1940300,
    marketCapCr: 434900,
    peRatio: 39.6,
    dayHigh: 1824.0,
    dayLow: 1785.0,
    fiftyTwoWeekHigh: 1960.35,
    fiftyTwoWeekLow: 1208.0,
  },
  {
    symbol: "TATASTEEL",
    name: "Tata Steel Ltd.",
    exchange: "NSE",
    sector: "Metals",
    price: 146.4,
    prevClose: 149.1,
    volume: 28450900,
    marketCapCr: 182700,
    peRatio: 42.3,
    dayHigh: 150.2,
    dayLow: 145.1,
    fiftyTwoWeekHigh: 184.6,
    fiftyTwoWeekLow: 128.2,
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    exchange: "NSE",
    sector: "Automobile",
    price: 782.45,
    prevClose: 794.9,
    volume: 12190300,
    marketCapCr: 287900,
    peRatio: 9.2,
    dayHigh: 798.0,
    dayLow: 778.5,
    fiftyTwoWeekHigh: 1179.0,
    fiftyTwoWeekLow: 718.0,
  },
  {
    symbol: "KPITTECH",
    name: "KPIT Technologies Ltd.",
    exchange: "NSE",
    sector: "IT",
    price: 1428.9,
    prevClose: 1380.1,
    volume: 1620400,
    marketCapCr: 39150,
    peRatio: 52.8,
    dayHigh: 1441.0,
    dayLow: 1375.0,
    fiftyTwoWeekHigh: 1928.7,
    fiftyTwoWeekLow: 1270.0,
  },
  {
    symbol: "TITAN",
    name: "Titan Company Ltd.",
    exchange: "NSE",
    sector: "Consumer",
    price: 3348.7,
    prevClose: 3321.4,
    volume: 980400,
    marketCapCr: 297200,
    peRatio: 84.5,
    dayHigh: 3369.0,
    dayLow: 3310.0,
    fiftyTwoWeekHigh: 3886.95,
    fiftyTwoWeekLow: 3055.65,
  },
  {
    symbol: "NTPC",
    name: "NTPC Ltd.",
    exchange: "NSE",
    sector: "Energy",
    price: 356.25,
    prevClose: 351.8,
    volume: 13400200,
    marketCapCr: 345400,
    peRatio: 16.4,
    dayHigh: 359.5,
    dayLow: 350.1,
    fiftyTwoWeekHigh: 448.45,
    fiftyTwoWeekLow: 296.55,
  },
];

let cache = {
  stocks: null,
  expiresAt: 0,
};

function enrichStock(stock) {
  const change = Number((stock.price - stock.prevClose).toFixed(2));
  const changePercent = Number(((change / stock.prevClose) * 100).toFixed(2));
  return {
    ...stock,
    change,
    changePercent,
    isDown: change < 0,
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
    lastUpdated: new Date().toISOString(),
  };
}

function getAllStocksSnapshot() {
  if (previewQuotes.getStore()) return previewQuotes.getStore();
  const now = Date.now();
  if (cache.stocks && cache.expiresAt > now) {
    return cache.stocks;
  }

  const enriched = DEMO_STOCKS.map(enrichStock);
  cache = {
    stocks: enriched,
    expiresAt: now + CACHE_TTL_MS,
  };
  return enriched;
}

function getStockQuote(symbol) {
  if (!symbol) return null;
  const normalized = String(symbol).trim().toUpperCase();
  const stocks = getAllStocksSnapshot();
  return stocks.find((s) => s.symbol === normalized) || null;
}

function getMarketIndices() {
  const lastUpdated = new Date().toISOString();
  return {
    indices: DEMO_INDICES.map((idx) => ({
      ...idx,
      isDown: idx.change < 0,
      isDemoData: true,
      dataSource: "Tradix Demo Market Feed",
      lastUpdated,
    })),
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
    lastUpdated,
  };
}

function queryStocks({
  search = "",
  sector = "",
  trend = "all",
  minPe,
  maxPe,
  minPrice,
  maxPrice,
  sortBy = "marketCapCr",
  sortOrder = "desc",
  page = 1,
  limit = 20,
} = {}) {
  let results = [...getAllStocksSnapshot()];

  if (search) {
    const q = String(search).trim().toLowerCase();
    results = results.filter(
      (s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }

  if (sector && sector.toLowerCase() !== "all") {
    const sec = String(sector).trim().toLowerCase();
    results = results.filter((s) => s.sector.toLowerCase() === sec);
  }

  if (trend === "gainers") {
    results = results.filter((s) => s.changePercent > 0);
  } else if (trend === "losers") {
    results = results.filter((s) => s.changePercent < 0);
  }

  if (minPe !== undefined && minPe !== "" && Number.isFinite(Number(minPe))) {
    results = results.filter((s) => s.peRatio >= Number(minPe));
  }
  if (maxPe !== undefined && maxPe !== "" && Number.isFinite(Number(maxPe))) {
    results = results.filter((s) => s.peRatio <= Number(maxPe));
  }
  if (minPrice !== undefined && minPrice !== "" && Number.isFinite(Number(minPrice))) {
    results = results.filter((s) => s.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== "" && Number.isFinite(Number(maxPrice))) {
    results = results.filter((s) => s.price <= Number(maxPrice));
  }

  const allowedSortFields = new Set(["symbol", "price", "changePercent", "volume", "marketCapCr", "peRatio"]);
  const field = allowedSortFields.has(sortBy) ? sortBy : "marketCapCr";
  const dir = sortOrder === "asc" ? 1 : -1;

  results.sort((a, b) => {
    if (typeof a[field] === "string") {
      return a[field].localeCompare(b[field]) * dir;
    }
    return (a[field] - b[field]) * dir;
  });

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const total = results.length;
  const start = (safePage - 1) * safeLimit;
  const items = results.slice(start, start + safeLimit);

  return {
    stocks: items,
    sectors: [...new Set(DEMO_STOCKS.map((s) => s.sector))].sort(),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Generates deterministic OHLCV historical candles anchored on the current demo price
 * so stock detail charts are reproducible without external API dependencies.
 */
function getStockHistory(symbol, days = 30) {
  const quote = getStockQuote(symbol);
  if (!quote) return null;

  const count = Math.min(180, Math.max(7, parseInt(days, 10) || 30));
  const candles = [];
  const seedBase = quote.symbol.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  let runningClose = quote.price * 0.94;
  const today = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    const wave = Math.sin((i + seedBase) * 0.45) * 0.015 + Math.cos((i * 3 + seedBase) * 0.2) * 0.008;
    const open = Number(runningClose.toFixed(2));
    const close = i === 0 ? quote.price : Number((open * (1 + wave)).toFixed(2));
    const spread = Math.abs(close - open) + open * 0.007;
    const high = Number((Math.max(open, close) + spread * 0.6).toFixed(2));
    const low = Number(Math.max(1, Math.min(open, close) - spread * 0.5).toFixed(2));
    const volume = Math.round(quote.volume * (0.7 + ((seedBase + i * 7) % 6) * 0.1));

    candles.push({
      date: date.toISOString().slice(0, 10),
      open,
      high,
      low,
      close,
      volume,
    });

    runningClose = close;
  }

  return {
    symbol: quote.symbol,
    candles,
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
    lastUpdated: new Date().toISOString(),
  };
}

function getBenchmarkHistory(days = 30) {
  const nifty = DEMO_INDICES.find((i) => i.symbol === "NIFTY 50");
  const count = Math.min(180, Math.max(7, parseInt(days, 10) || 30));
  const series = [];
  let runningClose = nifty.price * 0.965;
  const today = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const wave = Math.sin(i * 0.38) * 0.006 + Math.cos(i * 0.21) * 0.003;
    const close = i === 0 ? nifty.price : Number((runningClose * (1 + wave)).toFixed(2));
    series.push({
      date: date.toISOString().slice(0, 10),
      close,
    });
    runningClose = close;
  }

  const base = series[0]?.close || nifty.price;
  const enriched = series.map((pt) => ({
    ...pt,
    returnPercent: Number((((pt.close - base) / base) * 100).toFixed(2)),
  }));

  return {
    symbol: nifty.symbol,
    series: enriched,
    totalReturnPercent: enriched[enriched.length - 1]?.returnPercent || 0,
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
  };
}

function getMarketHeatmap(sector = "all") {
  let stocks = getAllStocksSnapshot();
  if (sector && sector.toLowerCase() !== "all") {
    const sec = String(sector).trim().toLowerCase();
    stocks = stocks.filter((s) => s.sector.toLowerCase() === sec);
  }

  const sectorGroupsMap = new Map();
  for (const s of stocks) {
    const list = sectorGroupsMap.get(s.sector) || [];
    list.push({
      symbol: s.symbol,
      name: s.name,
      sector: s.sector,
      price: s.price,
      change: s.change,
      changePercent: s.changePercent,
      isDown: s.isDown,
      marketCapCr: s.marketCapCr,
      volume: s.volume,
    });
    sectorGroupsMap.set(s.sector, list);
  }

  const groups = Array.from(sectorGroupsMap.entries())
    .map(([secName, items]) => {
      const sorted = items.sort((a, b) => b.marketCapCr - a.marketCapCr);
      const totalMarketCapCr = sorted.reduce((sum, item) => sum + item.marketCapCr, 0);
      return {
        sector: secName,
        totalMarketCapCr,
        stocks: sorted,
      };
    })
    .sort((a, b) => b.totalMarketCapCr - a.totalMarketCapCr);

  return {
    groups,
    sectors: [...new Set(DEMO_STOCKS.map((s) => s.sector))].sort(),
    sizeMetric: "Market Capitalization (₹ Cr)",
    isDemoData: true,
    dataSource: "Tradix Demo Market Feed",
    lastUpdated: new Date().toISOString(),
  };
}

// Each step is derived from the base quotes, so prices stay bounded.
// Only requests in the isolated demo context see these simulated changes.
function previewStep(step) {
  return DEMO_STOCKS.map((stock, i) => {
    const move = Math.sin(step * 1.2 + i * 2.3) * 0.018 + Math.sin(step * 0.5 + i) * 0.009;
    const price = step === 0 ? stock.price : Number((stock.price * (1 + move)).toFixed(2));
    return enrichStock({
      ...stock, price,
      dayHigh: Math.max(stock.dayHigh, price),
      dayLow: Math.min(stock.dayLow, price),
    });
  });
}

module.exports = {
  previewStep,
  withQuotes: (quotes, task) => previewQuotes.run(quotes, task),
  getMarketIndices,
  getAllStocksSnapshot,
  getStockQuote,
  queryStocks,
  getStockHistory,
  getBenchmarkHistory,
  getMarketHeatmap,
};
