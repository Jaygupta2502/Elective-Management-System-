const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const { submitSelections } = require("../controllers/electiveEnrollmentController");
const { updateCAMarks } = require("../controllers/electiveEnrollmentController");

router.post("/submit", verifyToken, submitSelections);
router.post("/update-ca-marks", updateCAMarks);

module.exports = router;
