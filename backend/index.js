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
  res.status(200).json({
    status: "ok",
    service: "tradix-backend",
    database: dbState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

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
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error.",
  });
});

async function startServer() {
  try {
    if (MONGO_URL) {
      await mongoose.connect(MONGO_URL);
      console.log("DB connected");
    } else {
      console.warn("MONGO_URL not set; starting server without database connection.");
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
