const { model } = require("mongoose");
const { UserPreferencesSchema } = require("../schemas/UserPreferencesSchema");

const UserPreferencesModel = new model("user_preference", UserPreferencesSchema);

module.exports = { UserPreferencesModel };
