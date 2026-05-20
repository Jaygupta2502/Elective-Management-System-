const mongoose = require("mongoose");

const electiveSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true },
    srNo: { type: Number, required: true },
    courseName: { type: String, required: true },
    bucket: { type: String, required: true },
    category: { type: String, required: true },
    maxSeats: { type: Number, default: null },
    availableFrom: { type: Date, required: true },
    availableUntil: { type: Date, required: true },
    semester: {
  type: Number,
  required: true, // Example: 1,2,3,4,5,6,7,8
},
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coordinator",
      required: true,
    },
    is_active: {
  type: Boolean,
  default: true, // admin override
},
is_full: {
  type: Boolean,
  default: false, // auto-managed
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Elective", electiveSchema);
