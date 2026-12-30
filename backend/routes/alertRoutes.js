const express = require("express");
const {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  evaluateUserAlerts,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} = require("../controllers/alertController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/api/alerts", requireAuth, getAlerts);
router.post("/api/alerts", requireAuth, createAlert);
router.post("/api/alerts/evaluate", requireAuth, evaluateUserAlerts);
router.put("/api/alerts/:id", requireAuth, updateAlert);
router.delete("/api/alerts/:id", requireAuth, deleteAlert);

router.get("/api/notifications", requireAuth, getNotifications);
router.put("/api/notifications/read-all", requireAuth, markAllNotificationsRead);
router.put("/api/notifications/:id/read", requireAuth, markNotificationRead);

module.exports = router;
