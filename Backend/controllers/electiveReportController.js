const ElectiveEnrollment = require("../models/ElectiveEnrollment");
const Elective = require("../models/Elective");

/**
 * GET ELECTIVE REPORT
 * Returns students enrolled in an elective with FULL student details
 */
exports.getElectiveReport = async (req, res) => {
  try {
    // 🔹 Get all electives
    const electives = await Elective.find();

    const reports = [];

    for (const elective of electives) {
      const enrollments = await ElectiveEnrollment.find({
        electiveId: elective._id,
      }).populate({
        path: "studentId",
        select: "name enrollmentNumber email phone semester",
      });

  const students = enrollments.map((e) => ({
  // 🔥 REQUIRED FOR MARKS UPLOAD
  electiveId: elective._id.toString(),

  // Student details
  name: e.studentId?.name || "",
  enrollment_no: e.studentId?.enrollmentNumber || "",
  email: e.studentId?.email || "",
  phone: e.studentId?.phone || "",
  semester: e.studentId?.semester || e.semester,

  // 🔥 CA MARKS (FROM ElectiveEnrollment)
  ca1: e.caMarks?.ca1 ?? "",
  ca2: e.caMarks?.ca2 ?? "",
  ca3: e.caMarks?.ca3 ?? "",
  ca4: e.caMarks?.ca4 ?? "",
  internalTotal: e.caMarks?.internalTotal ?? "",
}));



      reports.push({
  electiveId: elective._id,

  // ✅ FIXED FIELD NAMES
  electiveName: elective.courseName,
  courseCode: elective.courseCode,
  bucket: elective.bucket,
  maxSeats: elective.maxSeats,

  total_students: students.length,
  students,
});
    }

    res.status(200).json(reports);
  } catch (error) {
    console.error("❌ Elective report error:", error);
    res.status(500).json({
      message: "Failed to fetch elective reports",
    });
  }
};

