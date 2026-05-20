const express = require("express");
const router = express.Router();

// ✅ IMPORT THE CORRECT FUNCTION NAME
const { getElectiveReport } = require("../controllers/electiveReportController");

// ✅ USE THE SAME NAME IN ROUTE
router.get("/report", getElectiveReport);

module.exports = router;
