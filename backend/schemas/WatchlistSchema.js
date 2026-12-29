const { Schema } = require("mongoose");

const WatchlistSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    symbols: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

WatchlistSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = { WatchlistSchema };
