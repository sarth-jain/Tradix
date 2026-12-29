const { Schema } = require("mongoose");

const PortfolioSnapshotSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    totalAccountValuePaise: {
      type: Number,
      required: true,
    },
    holdingsValuePaise: {
      type: Number,
      required: true,
    },
    investedPaise: {
      type: Number,
      required: true,
    },
    cashBalancePaise: {
      type: Number,
      required: true,
    },
    unrealizedPnlPaise: {
      type: Number,
      required: true,
    },
    realizedPnlPaise: {
      type: Number,
      required: true,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

PortfolioSnapshotSchema.index({ userId: 1, recordedAt: 1 });

module.exports = { PortfolioSnapshotSchema };
