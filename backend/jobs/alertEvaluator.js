const cron = require("node-cron");
const mongoose = require("mongoose");
const { evaluateActiveAlerts } = require("../services/alertService");

let scheduledTask = null;

function startAlertEvaluatorJob() {
  if (scheduledTask) return scheduledTask;

  // Evaluate active price alerts every minute when MongoDB is connected
  scheduledTask = cron.schedule("* * * * *", async () => {
    if (mongoose.connection.readyState !== 1) return;
    try {
      const summary = await evaluateActiveAlerts();
      if (summary.triggeredCount > 0) {
        console.log(
          `[alertEvaluator] Checked ${summary.checkedCount} alerts, triggered ${summary.triggeredCount}.`
        );
      }
    } catch (err) {
      console.error("[alertEvaluator] Error evaluating alerts:", err.message);
    }
  });

  return scheduledTask;
}

function stopAlertEvaluatorJob() {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
}

module.exports = {
  startAlertEvaluatorJob,
  stopAlertEvaluatorJob,
};
