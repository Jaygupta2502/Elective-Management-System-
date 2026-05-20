const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/studentController");

// Student Profile
router.get("/me", verifyToken, getMyProfile);
router.put("/me", verifyToken, updateMyProfile);

module.exports = router;
