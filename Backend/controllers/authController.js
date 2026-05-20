const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");
const Support = require("../models/Support");
const Coordinator = require("../models/Coordinator");

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    let user = null;
    let role = null;

    // 1️⃣ Student
    user = await Student.findOne({ email: email.trim().toLowerCase() });
    role = "student";

    // 2️⃣ Coordinator
    if (!user) {
      user = await Coordinator.findOne({ email: email.trim().toLowerCase() });
      role = "coordinator";
    }

    // 3️⃣ Support
    if (!user) {
      user = await Support.findOne({ email: email.trim().toLowerCase() });
      role = "support";
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    console.error("Unified login error:", err);
    res.status(500).json({ message: "Login failed" });
  }
};
