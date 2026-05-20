// Backend/controllers/coordinatorAuthController.js
const Coordinator = require("../models/Coordinator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.coordinatorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required" });

    const coord = await Coordinator.findOne({ email });
    if (!coord) return res.status(404).json({ message: "Coordinator not found" });

    const valid = await bcrypt.compare(password, coord.password);
    if (!valid) return res.status(400).json({ message: "Incorrect password" });

    const token = jwt.sign(
      { id: coord._id, role: "coordinator", email: coord.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({ token, coordinator: coord });
  } catch (err) {
    console.error("coordinatorLogin error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
