const marketDataService = require("../services/marketDataService");

function getIndices(req, res) {
  return res.status(200).json(marketDataService.getMarketIndices());
}

function getStocks(req, res) {
  const { search, sector, trend, minPe, maxPe, minPrice, maxPrice, sortBy, sortOrder, page, limit } =
    req.query;
  const result = marketDataService.queryStocks({
    search,
    sector,
    trend,
    minPe,
    maxPe,
    minPrice,
    maxPrice,
    sortBy,
    sortOrder,
    page,
    limit,
  });
  return res.status(200).json(result);
}

function getStockDetails(req, res) {
  const quote = marketDataService.getStockQuote(req.params.symbol);
  if (!quote) {
    return res.status(404).json({ message: `Stock symbol '${req.params.symbol}' not found.` });
  }
  return res.status(200).json({ stock: quote });
}

function getStockHistory(req, res) {
  const days = req.query.days || 30;
  const history = marketDataService.getStockHistory(req.params.symbol, days);
  if (!history) {
    return res.status(404).json({ message: `Stock symbol '${req.params.symbol}' not found.` });
  }
  return res.status(200).json(history);
}

function getHeatmap(req, res) {
  const sector = req.query.sector || "all";
  return res.status(200).json(marketDataService.getMarketHeatmap(sector));
}

module.exports = {
  getIndices,
  getStocks,
  getStockDetails,
  getStockHistory,
  getHeatmap,
};
