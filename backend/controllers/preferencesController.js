const { UserPreferencesModel } = require("../model/UserPreferencesModel");

async function ensurePreferences(userId) {
  return UserPreferencesModel.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: {
        userId,
        theme: "dark",
        defaultOrderType: "MARKET",
        aiPortfolioConsent: false,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function getPreferences(req, res, next) {
  try {
    const prefs = await ensurePreferences(req.user.id);
    return res.status(200).json({
      preferences: {
        theme: prefs.theme,
        defaultOrderType: prefs.defaultOrderType,
        aiPortfolioConsent: prefs.aiPortfolioConsent,
        updatedAt: prefs.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updatePreferences(req, res, next) {
  try {
    const updates = {};
    if (req.body.theme !== undefined) {
      if (!["dark", "light"].includes(req.body.theme)) {
        return res.status(400).json({ message: "Theme must be 'dark' or 'light'." });
      }
      updates.theme = req.body.theme;
    }
    if (req.body.defaultOrderType !== undefined) {
      if (!["MARKET", "LIMIT"].includes(req.body.defaultOrderType)) {
        return res.status(400).json({ message: "defaultOrderType must be 'MARKET' or 'LIMIT'." });
      }
      updates.defaultOrderType = req.body.defaultOrderType;
    }
    if (req.body.aiPortfolioConsent !== undefined) {
      if (typeof req.body.aiPortfolioConsent !== "boolean") {
        return res.status(400).json({ message: "aiPortfolioConsent must be a boolean." });
      }
      updates.aiPortfolioConsent = req.body.aiPortfolioConsent;
    }

    const prefs = await UserPreferencesModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updates },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      message: "Preferences updated.",
      preferences: {
        theme: prefs.theme,
        defaultOrderType: prefs.defaultOrderType,
        aiPortfolioConsent: prefs.aiPortfolioConsent,
        updatedAt: prefs.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPreferences,
  updatePreferences,
};
