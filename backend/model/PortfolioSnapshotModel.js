const { model } = require("mongoose");
const { PortfolioSnapshotSchema } = require("../schemas/PortfolioSnapshotSchema");

const PortfolioSnapshotModel = new model("portfolio_snapshot", PortfolioSnapshotSchema);

module.exports = { PortfolioSnapshotModel };
