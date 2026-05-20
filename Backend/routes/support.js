// Backend/routes/support.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

const { uploadStudents, getAllStudents } = require("../controllers/supportController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.get("/students", verifyToken, requireRole("support"), getAllStudents);
router.post("/upload-students", verifyToken, requireRole("support"), upload.single("file"), uploadStudents);

module.exports = router;
