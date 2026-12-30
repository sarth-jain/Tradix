const { Schema } = require("mongoose");

const PriceAlertSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    condition: {
      type: String,
      enum: ["ABOVE", "BELOW"],
      required: true,
    },
    targetPrice: {
      type: Number,
      required: true,
      min: 0.01,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "TRIGGERED"],
      default: "ACTIVE",
      index: true,
    },
    triggeredAt: {
      type: Date,
    },
    triggeredPrice: {
      type: Number,
    },
  },
  { timestamps: true }
);

PriceAlertSchema.index({ userId: 1, status: 1, createdAt: -1 });

module.exports = { PriceAlertSchema };
