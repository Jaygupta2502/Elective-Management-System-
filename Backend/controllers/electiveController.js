const Elective = require("../models/Elective");
const ElectiveEnrollment = require("../models/ElectiveEnrollment");

exports.createElective = async (req, res) => {
  try {
    const elective = await Elective.create({
      ...req.body,
      coordinatorId: req.user.id, // from JWT
    });

    res.status(201).json(elective);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


exports.getElectives = async (req, res) => {
  const now = new Date();

  const { semester } = req.query;

const filter = {};
if (semester) {
  filter.semester = Number(semester);
}

const electives = await Elective.find(filter);

  const enriched = await Promise.all(
    electives.map(async (e) => {
      const enrolledCount = await ElectiveEnrollment.countDocuments({
        electiveId: e._id,
      });

      const hasAvailableSeats =
        e.max_seats == null || enrolledCount < e.max_seats;

      const isWithinTime =
        (!e.available_from || new Date(e.available_from) <= now) &&
        (!e.available_until || new Date(e.available_until) >= now);

      return {
        ...e.toObject(),
        enrolled_count: enrolledCount,
        has_available_seats: hasAvailableSeats,
        is_open: isWithinTime,
      };
    })
  );

  res.json(enriched);
};


exports.updateElective = async (req, res) => {
  try {
    const elective = await Elective.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!elective) {
      return res.status(404).json({ message: "Elective not found" });
    }

    res.json(elective);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteElective = async (req, res) => {
  try {
    const elective = await Elective.findByIdAndDelete(req.params.id);

    if (!elective) {
      return res.status(404).json({ message: "Elective not found" });
    }

    res.json({ message: "Elective deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
