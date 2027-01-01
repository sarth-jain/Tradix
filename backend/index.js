require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const passport = require("passport");

const { PORT, MONGO_URL, FRONTEND_URL, DASHBOARD_URL } = require("./config/env");
const { UsersModel } = require("./model/UsersModel");
const { sanitizeInput } = require("./middleware/sanitize");
const authRoutes = require("./routes/authRoutes");
const walletRoutes = require("./routes/walletRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const marketRoutes = require("./routes/marketRoutes");
const preferencesRoutes = require("./routes/preferencesRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");
const alertRoutes = require("./routes/alertRoutes");
const journalRoutes = require("./routes/journalRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { startAlertEvaluatorJob } = require("./jobs/alertEvaluator");

const app = express();

app.use(
  cors({
    origin: [FRONTEND_URL, DASHBOARD_URL],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(sanitizeInput);
app.use(passport.initialize());
passport.use(UsersModel.createStrategy());

app.get("/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  res.status(dbState === 1 ? 200 : 503).json({
    status: dbState === 1 ? "ok" : "unavailable",
    service: "tradix-backend",
    database: dbState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res, next) => app.locals.previewMarket ? app.locals.previewMarket(req, res, next) : next());
app.use(authRoutes);
app.use(walletRoutes);
app.use(portfolioRoutes);
app.use(marketRoutes);
app.use(preferencesRoutes);
app.use(watchlistRoutes);
app.use(alertRoutes);
app.use(journalRoutes);
app.use(aiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((err, req, res, next) => {
  const status = ["CastError", "ValidationError"].includes(err.name) ? 400 : err.status || 500;
  if (status >= 500) console.error("Request failed", err.name, err.code);
  res.status(status).json({ message: status >= 500 ? "Internal server error." : "Invalid request." });
});

async function startServer() {
  try {
    if (MONGO_URL) {
      await require("./config/database").connectDatabase(MONGO_URL);
      console.log("DB connected");
    } else {
      throw new Error("Configure MONGO_URL or run npm run demo from the repository root.");
    }
    app.listen(PORT, () => {
      console.log(`App started on port ${PORT}`);
      startAlertEvaluatorJob();
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
