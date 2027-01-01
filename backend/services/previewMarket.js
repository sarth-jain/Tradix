const { requireAuth } = require("../middleware/auth");
const { runTrade } = require("../config/database");
const { previewStep, withQuotes } = require("./marketDataService");
const { matchPendingOrders } = require("./tradingEngine");
const { evaluateActiveAlerts } = require("./alertService");
const { recordPortfolioSnapshot } = require("./analyticsService");

// Mounted only by demo.js. Each temporary account has its own market clock.
function createPreviewMarket() {
  const steps = new Map();
  const advancing = new Set();

  return function previewMarket(req, res, next) {
    if (!req.headers.authorization || req.path.startsWith("/api/auth/")) return next();
    return requireAuth(req, res, async () => {
      const id = req.user.id;
      const step = steps.get(id) || 0;
      if (req.path !== "/api/preview/advance" || req.method !== "POST") {
        return withQuotes(previewStep(step), next);
      }
      if (advancing.has(id)) return res.status(409).json({ message: "Market update in progress." });
      advancing.add(id);
      try {
        const result = await withQuotes(previewStep(step + 1), () => runTrade(async () => {
          const fills = await matchPendingOrders(id);
          if (!fills) await recordPortfolioSnapshot(id);
          const { triggeredCount } = await evaluateActiveAlerts(id);
          return { fills, triggeredCount, step: step + 1 };
        }));
        steps.set(id, result.step);
        res.json(result);
      } catch (error) {
        next(error);
      } finally {
        advancing.delete(id);
      }
    });
  };
}
module.exports = { createPreviewMarket };
