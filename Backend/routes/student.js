// Backend/routes/student.js
const express = require("express");
const router = express.Router();
const { getStudentMarks } = require("../controllers/studentController");
const { verifyToken } = require("../middleware/authMiddleware");


router.get("/marks", verifyToken, getStudentMarks);

module.exports = router;
