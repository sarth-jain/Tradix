const { Schema } = require("mongoose");
const { INITIAL_VIRTUAL_BALANCE_PAISE } = require("../config/env");

const WalletSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true,
      index: true,
    },
    balancePaise: {
      type: Number,
      required: true,
      default: INITIAL_VIRTUAL_BALANCE_PAISE,
      min: 0,
    },
    reservedPaise: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    realizedPnlPaise: {
      type: Number,
      required: true,
      default: 0,
    },
    initialGrantIssued: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = { WalletSchema };
