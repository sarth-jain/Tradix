const { AI_API_KEY, AI_PROVIDER } = require("../config/env");
const { UserPreferencesModel } = require("../model/UserPreferencesModel");
const { EDUCATIONAL_DISCLAIMER, generateAiReply } = require("../services/aiService");

async function getAiStatus(req, res, next) {
  try {
    const prefs = await UserPreferencesModel.findOne({ userId: req.user.id });
    return res.status(200).json({
      mode: AI_API_KEY ? "live" : "demo",
      provider: AI_API_KEY ? AI_PROVIDER : "tradix-demo",
      aiPortfolioConsent: Boolean(prefs?.aiPortfolioConsent),
      disclaimer: EDUCATIONAL_DISCLAIMER,
    });
  } catch (err) {
    return next(err);
  }
}

async function chatWithAi(req, res, next) {
  try {
    const message = String(req.body.message || "").trim();
    const includePortfolio = Boolean(req.body.includePortfolio);

    if (!message) {
      return res.status(400).json({ message: "Please enter a question for Tradix AI." });
    }
    if (message.length > 1000) {
      return res.status(400).json({ message: "Question must be 1000 characters or fewer." });
    }

    if (includePortfolio) {
      const prefs = await UserPreferencesModel.findOne({ userId: req.user.id });
      if (!prefs?.aiPortfolioConsent) {
        return res.status(403).json({
          message:
            "User consent is required before sending personal portfolio data to Tradix AI. Enable portfolio consent first.",
        });
      }
    }

    const result = await generateAiReply({
      userId: req.user.id,
      question: message,
      includePortfolio,
    });

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAiStatus,
  chatWithAi,
};
