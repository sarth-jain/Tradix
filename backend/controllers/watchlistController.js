const { WatchlistModel } = require("../model/WatchlistModel");
const marketDataService = require("../services/marketDataService");

const DEFAULT_SYMBOLS = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK"];

function enrichWatchlist(doc) {
  const items = (doc.symbols || [])
    .map((sym) => marketDataService.getStockQuote(sym))
    .filter(Boolean);

  return {
    id: doc._id,
    name: doc.name,
    symbols: doc.symbols || [],
    stocks: items,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function ensureDefaultWatchlist(userId) {
  const count = await WatchlistModel.countDocuments({ userId });
  if (count === 0) {
    try {
      await WatchlistModel.create({
        userId,
        name: "My Watchlist",
        symbols: DEFAULT_SYMBOLS,
      });
    } catch (err) {
      // Ignore duplicate if concurrent request created it first
      if (err.code !== 11000) throw err;
    }
  }
}

async function getWatchlists(req, res, next) {
  try {
    await ensureDefaultWatchlist(req.user.id);
    const lists = await WatchlistModel.find({ userId: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json({ watchlists: lists.map(enrichWatchlist) });
  } catch (err) {
    return next(err);
  }
}

async function createWatchlist(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 40) {
      return res.status(400).json({ message: "Watchlist name (1-40 chars) is required." });
    }

    const rawSymbols = Array.isArray(req.body.symbols) ? req.body.symbols : [];
    const validSymbols = [
      ...new Set(
        rawSymbols
          .map((s) => String(s).trim().toUpperCase())
          .filter((sym) => Boolean(marketDataService.getStockQuote(sym)))
      ),
    ];

    const created = await WatchlistModel.create({
      userId: req.user.id,
      name,
      symbols: validSymbols,
    });

    return res.status(201).json({
      message: "Watchlist created.",
      watchlist: enrichWatchlist(created),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A watchlist with this name already exists." });
    }
    return next(err);
  }
}

async function renameWatchlist(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    if (!name || name.length > 40) {
      return res.status(400).json({ message: "Watchlist name (1-40 chars) is required." });
    }

    const updated = await WatchlistModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { name } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Watchlist not found." });
    }

    return res.status(200).json({
      message: "Watchlist renamed.",
      watchlist: enrichWatchlist(updated),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A watchlist with this name already exists." });
    }
    return next(err);
  }
}

async function deleteWatchlist(req, res, next) {
  try {
    const deleted = await WatchlistModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Watchlist not found." });
    }

    return res.status(200).json({ message: "Watchlist deleted." });
  } catch (err) {
    return next(err);
  }
}

async function addStockToWatchlist(req, res, next) {
  try {
    const symbol = String(req.body.symbol || "").trim().toUpperCase();
    const quote = marketDataService.getStockQuote(symbol);
    if (!quote) {
      return res.status(400).json({ message: `Unknown stock symbol '${symbol}'.` });
    }

    const updated = await WatchlistModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $addToSet: { symbols: quote.symbol } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Watchlist not found." });
    }

    return res.status(200).json({
      message: `${quote.symbol} added to ${updated.name}.`,
      watchlist: enrichWatchlist(updated),
    });
  } catch (err) {
    return next(err);
  }
}

async function removeStockFromWatchlist(req, res, next) {
  try {
    const symbol = String(req.params.symbol || "").trim().toUpperCase();
    const updated = await WatchlistModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $pull: { symbols: symbol } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Watchlist not found." });
    }

    return res.status(200).json({
      message: `${symbol} removed from ${updated.name}.`,
      watchlist: enrichWatchlist(updated),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getWatchlists,
  createWatchlist,
  renameWatchlist,
  deleteWatchlist,
  addStockToWatchlist,
  removeStockFromWatchlist,
};
