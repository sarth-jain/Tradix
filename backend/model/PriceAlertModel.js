const { model } = require("mongoose");
const { PriceAlertSchema } = require("../schemas/PriceAlertSchema");

const PriceAlertModel = new model("price_alert", PriceAlertSchema);

module.exports = { PriceAlertModel };
