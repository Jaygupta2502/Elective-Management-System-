const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
const studentRoutes = require("./routes/student");
const coordinatorRoutes = require("./routes/coordinator");
const supportAuthRoutes = require("./routes/supportAuth");
const supportRoutes = require("./routes/support"); // for excel upload
const electiveRoutes=require("./routes/electiveRoutes");
const studentsRoutes = require("./routes/studentRoutes");


app.use("/api/auth", require("./routes/auth"));
app.use("/api/student", studentRoutes);
app.use("/api/coordinator", coordinatorRoutes);
app.use("/api/support-auth", supportAuthRoutes);
app.use("/api/support", supportRoutes); // Excel upload & fetch students
app.use("/api/electives",electiveRoutes);
app.use("/api/elective-enrollments", require("./routes/electiveEnrollmentRoutes"));
app.use("/api/elective-reports", require("./routes/electiveReportRoutes"));
app.use("/api/students", studentsRoutes);

// CONNECT DATABASE
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err));


// START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
