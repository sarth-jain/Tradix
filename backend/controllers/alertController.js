const { PriceAlertModel } = require("../model/PriceAlertModel");
const { NotificationModel } = require("../model/NotificationModel");
const marketDataService = require("../services/marketDataService");
const { evaluateActiveAlerts } = require("../services/alertService");

async function getAlerts(req, res, next) {
  try {
    const query = { userId: req.user.id };
    if (req.query.status && ["ACTIVE", "TRIGGERED"].includes(req.query.status.toUpperCase())) {
      query.status = req.query.status.toUpperCase();
    }

    const alerts = await PriceAlertModel.find(query).sort({ createdAt: -1 });
    const enriched = alerts.map((a) => {
      const quote = marketDataService.getStockQuote(a.symbol);
      return {
        id: a._id,
        symbol: a.symbol,
        condition: a.condition,
        targetPrice: a.targetPrice,
        status: a.status,
        currentPrice: quote ? quote.price : null,
        triggeredPrice: a.triggeredPrice ?? null,
        triggeredAt: a.triggeredAt ?? null,
        createdAt: a.createdAt,
      };
    });

    return res.status(200).json({ alerts: enriched });
  } catch (err) {
    return next(err);
  }
}

async function createAlert(req, res, next) {
  try {
    const symbol = String(req.body.symbol || "").trim().toUpperCase();
    const condition = String(req.body.condition || "").trim().toUpperCase();
    const targetPrice = Number(req.body.targetPrice);

    const quote = marketDataService.getStockQuote(symbol);
    if (!quote) {
      return res.status(400).json({ message: `Unknown stock symbol '${symbol}'.` });
    }
    if (!["ABOVE", "BELOW"].includes(condition)) {
      return res.status(400).json({ message: "Condition must be ABOVE or BELOW." });
    }
    if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
      return res.status(400).json({ message: "Target price must be a positive number." });
    }

    const alert = await PriceAlertModel.create({
      userId: req.user.id,
      symbol: quote.symbol,
      condition,
      targetPrice: Number(targetPrice.toFixed(2)),
      status: "ACTIVE",
    });

    return res.status(201).json({
      message: "Price alert created.",
      alert: {
        id: alert._id,
        symbol: alert.symbol,
        condition: alert.condition,
        targetPrice: alert.targetPrice,
        status: alert.status,
        currentPrice: quote.price,
        createdAt: alert.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateAlert(req, res, next) {
  try {
    const updates = {};
    if (req.body.condition !== undefined) {
      const condition = String(req.body.condition).trim().toUpperCase();
      if (!["ABOVE", "BELOW"].includes(condition)) {
        return res.status(400).json({ message: "Condition must be ABOVE or BELOW." });
      }
      updates.condition = condition;
    }
    if (req.body.targetPrice !== undefined) {
      const targetPrice = Number(req.body.targetPrice);
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
        return res.status(400).json({ message: "Target price must be a positive number." });
      }
      updates.targetPrice = Number(targetPrice.toFixed(2));
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update." });
    }

    const updated = await PriceAlertModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Price alert not found." });
    }

    return res.status(200).json({
      message: "Price alert updated.",
      alert: {
        id: updated._id,
        symbol: updated.symbol,
        condition: updated.condition,
        targetPrice: updated.targetPrice,
        status: updated.status,
        triggeredPrice: updated.triggeredPrice ?? null,
        triggeredAt: updated.triggeredAt ?? null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteAlert(req, res, next) {
  try {
    const deleted = await PriceAlertModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Price alert not found." });
    }

    return res.status(200).json({ message: "Price alert deleted." });
  } catch (err) {
    return next(err);
  }
}

async function evaluateUserAlerts(req, res, next) {
  try {
    const summary = await evaluateActiveAlerts(req.user.id);
    return res.status(200).json({
      message:
        summary.triggeredCount > 0
          ? `${summary.triggeredCount} alert(s) triggered.`
          : "No active alerts matched current market prices.",
      ...summary,
    });
  } catch (err) {
    return next(err);
  }
}

async function getNotifications(req, res, next) {
  try {
    const [items, unreadCount] = await Promise.all([
      NotificationModel.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50),
      NotificationModel.countDocuments({ userId: req.user.id, isRead: false }),
    ]);

    return res.status(200).json({
      notifications: items.map((n) => ({
        id: n._id,
        symbol: n.symbol || null,
        type: n.type,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
      unreadCount,
    });
  } catch (err) {
    return next(err);
  }
}

async function markNotificationRead(req, res, next) {
  try {
    const updated = await NotificationModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Notification not found." });
    }

    return res.status(200).json({ message: "Notification marked as read." });
  } catch (err) {
    return next(err);
  }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    await NotificationModel.updateMany(
      { userId: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    return res.status(200).json({ message: "All notifications marked as read." });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  evaluateUserAlerts,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
