const { model } = require("mongoose");
const { TradingJournalSchema } = require("../schemas/TradingJournalSchema");

const TradingJournalModel = new model("trading_journal", TradingJournalSchema);

module.exports = { TradingJournalModel };
