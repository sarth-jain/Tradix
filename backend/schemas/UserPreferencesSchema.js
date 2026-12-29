const { Schema } = require("mongoose");

const UserPreferencesSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      enum: ["dark", "light"],
      default: "dark",
    },
    defaultOrderType: {
      type: String,
      enum: ["MARKET", "LIMIT"],
      default: "MARKET",
    },
    aiPortfolioConsent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = { UserPreferencesSchema };
