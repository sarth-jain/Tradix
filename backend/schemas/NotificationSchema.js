const { Schema } = require("mongoose");

const NotificationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    alertId: {
      type: Schema.Types.ObjectId,
      ref: "price_alert",
    },
    symbol: {
      type: String,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["PRICE_ALERT", "ORDER", "SYSTEM"],
      default: "PRICE_ALERT",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });
// Prevent duplicate notifications for the same alert even under concurrent job runs
NotificationSchema.index(
  { userId: 1, alertId: 1 },
  { unique: true, partialFilterExpression: { alertId: { $type: "objectId" } } }
);

module.exports = { NotificationSchema };
