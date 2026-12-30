const { Schema } = require("mongoose");

const TradingJournalSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "order",
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    side: {
      type: String,
      enum: ["BUY", "SELL"],
      default: "BUY",
    },
    tradeDate: {
      type: Date,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    entryPrice: {
      type: Number,
      required: true,
      min: 0.01,
    },
    exitPrice: {
      type: Number,
      min: 0.01,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    strategyTags: {
      type: [String],
      default: [],
    },
    outcome: {
      type: String,
      enum: ["WIN", "LOSS", "BREAKEVEN", "OPEN"],
      default: "OPEN",
    },
  },
  { timestamps: true }
);

TradingJournalSchema.index({ userId: 1, tradeDate: -1 });

module.exports = { TradingJournalSchema };
