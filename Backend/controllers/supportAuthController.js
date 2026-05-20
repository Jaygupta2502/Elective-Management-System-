const Support = require("../models/Support");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.supportLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("🔐 Support login attempt");
    console.log("Email received:", email);
    console.log("Password received:", password);

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 🔎 Find support (normalized)
    const support = await Support.findOne({
      email: email.trim().toLowerCase(),
    });

    console.log("Support found:", support);

    if (!support) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 🔐 Compare password
    const isMatch = await bcrypt.compare(
      String(password),
      support.password
    );

    console.log("Password match:", isMatch);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: support._id,
        role: "support",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      user: {
        id: support._id,
        email: support.email,
        role: "support",
      },
    });
  } catch (err) {
    console.error("❌ Support login error:", err);
    res.status(500).json({
      message: "Server error during support login",
    });
  }
};

