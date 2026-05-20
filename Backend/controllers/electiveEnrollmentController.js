const Elective = require("../models/Elective");
const ElectiveEnrollment = require("../models/ElectiveEnrollment");
const mongoose = require("mongoose");
const Student = require("../models/Student");

exports.submitSelections = async (req, res) => {
  try {
    const { selections, semester } = req.body;
    const studentId = req.user?.id;
    const now = new Date();

    if (!studentId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!Array.isArray(selections) || selections.length === 0) {
      return res.status(400).json({ message: "No electives selected" });
    }

    for (const sel of selections) {
      const elective = await Elective.findById(sel.electiveId);
      if (!elective) {
        return res.status(404).json({ message: "Elective not found" });
      }

      // ⛔ Time window check
      if (
        (elective.available_from && new Date(elective.available_from) > now) ||
        (elective.available_until && new Date(elective.available_until) < now)
      ) {
        return res.status(400).json({
          message: `Elective ${elective.course_code} is not open for selection`,
        });
      }

      // ⛔ Seat limit check
      const count = await ElectiveEnrollment.countDocuments({
        electiveId: elective._id,
      });

      if (elective.max_seats != null && count >= elective.max_seats) {
        return res.status(400).json({
          message: `Elective ${elective.course_code} is full`,
        });
      }
      // ⛔ Duplicate enrollment check
      const alreadyEnrolled = await ElectiveEnrollment.findOne({
        studentId,
        electiveId: sel.electiveId,
      });


      if (alreadyEnrolled) {
        return res.status(400).json({
          message: `Already enrolled in ${elective.course_code}`,
        });
      }
    }

    const docs = selections.map((sel) => ({
      studentId,
      electiveId: sel.electiveId,
      bucket_name: sel.bucket_name,
      semester,
      attempt_number: sel.attempt_number,
    }));

    await ElectiveEnrollment.insertMany(docs);

    res.json({ message: "Electives submitted successfully" });
  } catch (err) {
    console.error("Enrollment Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.updateCAMarks = async (req, res) => {
  try {
    const { enrollmentNumber, electiveId, ca1, ca2, ca3, ca4 } = req.body;

    if (!enrollmentNumber || !electiveId) {
      return res.status(400).json({
        message: "Enrollment Number and Elective ID are required",
      });
    }

    const student = await Student.findOne({ enrollmentNumber });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const enrollment = await ElectiveEnrollment.findOne({
      studentId: student._id,
      electiveId,
    });

    if (!enrollment) {
      return res
        .status(404)
        .json({ message: "Student not enrolled in this elective" });
    }

    const total =
  [ca1, ca2, ca3, ca4]
    .map(Number)
    .filter(v => !isNaN(v))
    .reduce((a, b) => a + b, 0);

// 🔒 Cap total at 100
const internalTotal = Math.min(total, 100);

    enrollment.caMarks = {
      ca1,
      ca2,
      ca3,
      ca4,
      internalTotal,
    };

    await enrollment.save();

    res.json({ message: "CA marks updated correctly" });
  } catch (error) {
    console.error("CA update error:", error);
    res.status(500).json({ message: "Failed to update CA marks" });
  }
};
