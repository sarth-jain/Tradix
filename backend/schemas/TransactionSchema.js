const { Schema } = require("mongoose");

const TransactionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["INITIAL_GRANT", "BUY", "SELL", "RESERVE", "RELEASE", "RESET"],
      required: true,
    },
    symbol: {
      type: String,
      uppercase: true,
      trim: true,
    },
    qty: {
      type: Number,
      min: 0,
    },
    pricePaise: {
      type: Number,
      min: 0,
    },
    amountPaise: {
      type: Number,
      required: true,
    },
    balanceAfterPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "order",
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

TransactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = { TransactionSchema };
