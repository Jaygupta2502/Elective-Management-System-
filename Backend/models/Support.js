const mongoose = require("mongoose");

const SupportSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: String,
});

module.exports = mongoose.model("Support", SupportSchema);


