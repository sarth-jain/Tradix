const { TradingJournalModel } = require("../model/TradingJournalModel");
const { OrdersModel } = require("../model/OrdersModel");

function deriveOutcome({ side, entryPrice, exitPrice, requestedOutcome }) {
  if (exitPrice !== undefined && exitPrice !== null && Number.isFinite(exitPrice)) {
    const diff = side === "SELL" ? entryPrice - exitPrice : exitPrice - entryPrice;
    if (Math.abs(diff) < 0.005) return "BREAKEVEN";
    return diff > 0 ? "WIN" : "LOSS";
  }
  if (["WIN", "LOSS", "BREAKEVEN", "OPEN"].includes(requestedOutcome)) {
    return requestedOutcome;
  }
  return "OPEN";
}

function parseTags(rawTags) {
  if (Array.isArray(rawTags)) {
    return [...new Set(rawTags.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (typeof rawTags === "string") {
    return [
      ...new Set(
        rawTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
}

function formatEntry(doc) {
  let pnl = null;
  if (doc.exitPrice !== undefined && doc.exitPrice !== null) {
    const diff =
      doc.side === "SELL"
        ? doc.entryPrice - doc.exitPrice
        : doc.exitPrice - doc.entryPrice;
    pnl = Number((diff * doc.quantity).toFixed(2));
  }

  return {
    id: doc._id,
    orderId: doc.orderId || null,
    symbol: doc.symbol,
    side: doc.side,
    tradeDate: doc.tradeDate,
    quantity: doc.quantity,
    entryPrice: doc.entryPrice,
    exitPrice: doc.exitPrice ?? null,
    pnl,
    reason: doc.reason,
    notes: doc.notes || "",
    strategyTags: doc.strategyTags || [],
    outcome: doc.outcome,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function getJournalEntries(req, res, next) {
  try {
    const allUserEntries = await TradingJournalModel.find({ userId: req.user.id }).sort({
      tradeDate: -1,
      createdAt: -1,
    });

    const formattedAll = allUserEntries.map(formatEntry);
    const completed = formattedAll.filter((e) => e.outcome !== "OPEN");
    const wins = completed.filter((e) => e.outcome === "WIN").length;
    const losses = completed.filter((e) => e.outcome === "LOSS").length;
    const breakeven = completed.filter((e) => e.outcome === "BREAKEVEN").length;
    const winRatePercent =
      completed.length > 0 ? Number(((wins / completed.length) * 100).toFixed(2)) : 0;
    const netPnl = Number(
      completed.reduce((sum, e) => sum + (e.pnl || 0), 0).toFixed(2)
    );

    let filtered = formattedAll;
    const { search, outcome, tag } = req.query;
    if (search) {
      const q = String(search).trim().toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.symbol.toLowerCase().includes(q) ||
          e.reason.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q)
      );
    }
    if (outcome && ["WIN", "LOSS", "BREAKEVEN", "OPEN"].includes(outcome.toUpperCase())) {
      filtered = filtered.filter((e) => e.outcome === outcome.toUpperCase());
    }
    if (tag) {
      const t = String(tag).trim().toLowerCase();
      filtered = filtered.filter((e) =>
        e.strategyTags.some((st) => st.toLowerCase() === t)
      );
    }

    return res.status(200).json({
      entries: filtered,
      summary: {
        totalEntries: formattedAll.length,
        completedTrades: completed.length,
        wins,
        losses,
        breakeven,
        winRatePercent,
        netPnl,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createJournalEntry(req, res, next) {
  try {
    const symbol = String(req.body.symbol || "").trim().toUpperCase();
    const side = String(req.body.side || "BUY").trim().toUpperCase();
    const quantity = Number(req.body.quantity);
    const entryPrice = Number(req.body.entryPrice);
    const hasExit = req.body.exitPrice !== undefined && req.body.exitPrice !== "" && req.body.exitPrice !== null;
    const exitPrice = hasExit ? Number(req.body.exitPrice) : undefined;
    const reason = String(req.body.reason || "").trim();
    const notes = String(req.body.notes || "").trim();
    const tradeDate = req.body.tradeDate ? new Date(req.body.tradeDate) : new Date();

    if (!symbol) {
      return res.status(400).json({ message: "Stock symbol is required." });
    }
    if (!["BUY", "SELL"].includes(side)) {
      return res.status(400).json({ message: "Side must be BUY or SELL." });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: "Quantity must be a positive whole number." });
    }
    if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
      return res.status(400).json({ message: "Entry price must be positive." });
    }
    if (hasExit && (!Number.isFinite(exitPrice) || exitPrice <= 0)) {
      return res.status(400).json({ message: "Exit price must be positive." });
    }
    if (!reason) {
      return res.status(400).json({ message: "Reason for entering the trade is required." });
    }
    if (Number.isNaN(tradeDate.getTime())) {
      return res.status(400).json({ message: "Invalid trade date." });
    }

    let linkedOrderId;
    if (req.body.orderId) {
      const ownedOrder = await OrdersModel.findOne({
        _id: req.body.orderId,
        userId: req.user.id,
      });
      if (!ownedOrder) {
        return res.status(404).json({ message: "Linked order not found." });
      }
      linkedOrderId = ownedOrder._id;
    }

    const outcome = deriveOutcome({
      side,
      entryPrice,
      exitPrice,
      requestedOutcome: req.body.outcome,
    });

    const created = await TradingJournalModel.create({
      userId: req.user.id,
      orderId: linkedOrderId,
      symbol,
      side,
      tradeDate,
      quantity,
      entryPrice,
      ...(hasExit ? { exitPrice } : {}),
      reason,
      notes,
      strategyTags: parseTags(req.body.strategyTags),
      outcome,
    });

    return res.status(201).json({
      message: "Journal entry saved.",
      entry: formatEntry(created),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateJournalEntry(req, res, next) {
  try {
    const existing = await TradingJournalModel.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!existing) {
      return res.status(404).json({ message: "Journal entry not found." });
    }

    if (req.body.symbol !== undefined) {
      const sym = String(req.body.symbol).trim().toUpperCase();
      if (!sym) return res.status(400).json({ message: "Stock symbol cannot be empty." });
      existing.symbol = sym;
    }
    if (req.body.side !== undefined) {
      const side = String(req.body.side).trim().toUpperCase();
      if (!["BUY", "SELL"].includes(side)) {
        return res.status(400).json({ message: "Side must be BUY or SELL." });
      }
      existing.side = side;
    }
    if (req.body.quantity !== undefined) {
      const qty = Number(req.body.quantity);
      if (!Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({ message: "Quantity must be a positive whole number." });
      }
      existing.quantity = qty;
    }
    if (req.body.entryPrice !== undefined) {
      const ep = Number(req.body.entryPrice);
      if (!Number.isFinite(ep) || ep <= 0) {
        return res.status(400).json({ message: "Entry price must be positive." });
      }
      existing.entryPrice = ep;
    }
    if (req.body.exitPrice !== undefined) {
      if (req.body.exitPrice === "" || req.body.exitPrice === null) {
        existing.exitPrice = undefined;
      } else {
        const xp = Number(req.body.exitPrice);
        if (!Number.isFinite(xp) || xp <= 0) {
          return res.status(400).json({ message: "Exit price must be positive." });
        }
        existing.exitPrice = xp;
      }
    }
    if (req.body.reason !== undefined) {
      const reason = String(req.body.reason).trim();
      if (!reason) return res.status(400).json({ message: "Reason cannot be empty." });
      existing.reason = reason;
    }
    if (req.body.notes !== undefined) {
      existing.notes = String(req.body.notes).trim();
    }
    if (req.body.strategyTags !== undefined) {
      existing.strategyTags = parseTags(req.body.strategyTags);
    }
    if (req.body.tradeDate !== undefined) {
      const d = new Date(req.body.tradeDate);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ message: "Invalid trade date." });
      }
      existing.tradeDate = d;
    }

    existing.outcome = deriveOutcome({
      side: existing.side,
      entryPrice: existing.entryPrice,
      exitPrice: existing.exitPrice,
      requestedOutcome: req.body.outcome || existing.outcome,
    });

    await existing.save();

    return res.status(200).json({
      message: "Journal entry updated.",
      entry: formatEntry(existing),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteJournalEntry(req, res, next) {
  try {
    const deleted = await TradingJournalModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Journal entry not found." });
    }

    return res.status(200).json({ message: "Journal entry deleted." });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getJournalEntries,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
};
