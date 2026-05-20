const mongoose = require("mongoose");

const electiveEnrollmentSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student", // 🔥 MUST MATCH Student.js
    required: true,
  },
  electiveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Elective",
    required: true,
  },
  semester: String,
  bucket_name: String,
  attempt_number: Number,
  status: {
    type: String,
    default: "enrolled",
  },
  submitted_at: {
    type: Date,
    default: Date.now,
  },
    caMarks: {
    ca1: { type: Number, default: null },
    ca2: { type: Number, default: null },
    ca3: { type: Number, default: null },
    ca4: { type: Number, default: null },
    internalTotal: { type: Number, default: null },
  },
});

module.exports = mongoose.model("ElectiveEnrollment", electiveEnrollmentSchema);
