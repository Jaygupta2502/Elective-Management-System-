// Backend/controllers/coordinatorController.js
const Coordinator = require("../models/Coordinator");
const bcrypt = require("bcryptjs");

exports.createCoordinator = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password || !department)
      return res.status(400).json({ message: "All fields required" });

    const existing = await Coordinator.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const newCoord = await Coordinator.create({ name, email, password: hashed, department });
    return res.json({ coordinator: newCoord });
  } catch (err) {
    console.error("createCoordinator error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getAllCoordinators = async (req, res) => {
  try {
    const coords = await Coordinator.find({});
    return res.json(coords);
  } catch (err) {
    console.error("getAllCoordinators error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
