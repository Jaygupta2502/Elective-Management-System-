const router = require("express").Router();
const { login } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/login", login);

// Used by ProtectedRoute.tsx
router.get("/verify-token", verifyToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

module.exports = router;
