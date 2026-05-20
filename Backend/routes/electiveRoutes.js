const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const {
  createElective,
  getElectives,
  updateElective,
  deleteElective,
} = require("../controllers/electiveController");

router.post("/", verifyToken, createElective);
router.get("/", verifyToken, getElectives);
router.put("/:id", verifyToken, updateElective);
router.delete("/:id", verifyToken, deleteElective);

module.exports = router;
