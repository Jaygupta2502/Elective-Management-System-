const Student = require("../models/Student");
const ElectiveEnrollment = require("../models/ElectiveEnrollment");

/**
 * GET /api/students/me
 * Used by ProfileTab & StudentDashboard
 */
exports.getMyProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/students/me
 * Limited update (ONLY allowed fields)
 */
exports.updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true }
    ).select("-password");

    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getStudentMarks = async (req, res) => {
  try {
    const studentId = req.user.id; // from JWT

    const enrollments = await ElectiveEnrollment.find({
      studentId,
    })
      .populate("electiveId")
      .lean();

    const marksData = enrollments.map((e) => ({
      id: e._id,
      semester: e.semester,
      marks: e.caMarks?.internalTotal ?? null,
      bucket_name: e.bucket_name,
      elective: {
        course_code: e.electiveId.courseCode,
        course_name: e.electiveId.courseName,
        category: e.bucket_name,
      },
    }));

    res.json(marksData);
  } catch (error) {
    console.error("Student marks fetch error:", error);
    res.status(500).json({ message: "Failed to fetch student marks" });
  }
};
