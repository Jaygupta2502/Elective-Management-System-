const mongoose = require("mongoose");

const coordinatorSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String, // hashed
  department: String,
});

module.exports = mongoose.model("Coordinator", coordinatorSchema);
