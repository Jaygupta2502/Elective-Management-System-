const XLSX = require("xlsx");
const bcrypt = require("bcryptjs");
const Student = require("../models/Student");

/**
 * Detect semester from sheet name
 */
const getSemesterFromSheet = (sheetName) => {
  const name = sheetName.toLowerCase().replace(/\s+/g, "");

  if (name.includes("s.y.b.arch")) return 4;
  if (name.includes("t.y.b.arch")) return 6;
  if (name.includes("fourthyearb.arch")) return 8;
  if (name.includes("fifth.y.b.arch")) return 10;

  return null;
};

exports.uploadStudents = async (req, res) => {
  try {

    const workbook = XLSX.readFile(req.file.path);

    // ❌ Ignore first sheet (Total Count)
    const sheetNames = workbook.SheetNames.slice(1);

    let processedCount = 0;

    for (const sheetName of sheetNames) {
      console.log("📄 Processing sheet:", sheetName);

      const semester = getSemesterFromSheet(sheetName);
      if (!semester) {
        console.log("⚠️ No semester mapping for sheet:", sheetName);
        continue;
      }

      const sheet = workbook.Sheets[sheetName];

      // Read sheet as raw rows
      const sheetData = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
      });

      if (!sheetData || sheetData.length === 0) {
        console.log("⚠️ Empty sheet:", sheetName);
        continue;
      }

      // Find header row dynamically (row containing "Email")
      let headerRowIndex = -1;

      for (let i = 0; i < sheetData.length; i++) {
        const row = sheetData[i];
        if (
          row.some(
            (cell) =>
              typeof cell === "string" &&
              cell.toLowerCase().includes("email")
          )
        ) {
          headerRowIndex = i;
          break;
        }
      }

      if (headerRowIndex === -1) {
        console.log("❌ Header row not found in sheet:", sheetName);
        continue;
      }

      console.log(
        `✅ Header row found at index ${headerRowIndex} in ${sheetName}`
      );

      const headers = sheetData[headerRowIndex];
      const dataRows = sheetData.slice(headerRowIndex + 1);

      console.log(
        `📊 Data rows found in ${sheetName}:`,
        dataRows.length
      );

      for (const rowArray of dataRows) {
        const row = {};

        // Normalize headers (trim spaces)
        headers.forEach((header, idx) => {
          if (typeof header === "string") {
            row[header.trim()] = rowArray[idx];
          }
        });

        // Column mapping (MATCHES YOUR EXCEL)
        const email =
          row["Email ID"] ||
          row["Email Id"] ||
          row["Email"];

        const phone =
  row["Contact Number"] ||
  row["Contact No"] ||
  row["Contact No "] ||
  row["Mobile No"];

        const name =
          row["Name of the Student"] ||
          row["Student Name"] ||
          row["Name"];

        const enrollment =
          row["Enrollment Number"] ||
          row["Enrollment No"];

        // Convert safely to strings
        const emailStr = email ? String(email).trim() : "";
        const phoneStr = phone ? String(phone).trim() : "";
        const enrollmentStr = enrollment ? String(enrollment).trim() : "";

        // Skip rows without email (email is mandatory)
        if (!emailStr) {
          continue;
        }


        // Password = phone OR default
        // ❌ If phone number is missing, DO NOT INSERT STUDENT
if (!phoneStr) {
  console.log("⛔ Skipping student (missing contact number):", emailStr);
  continue;
}

// ✅ Password = Contact Number (STRICT)
const hashedPassword = await bcrypt.hash(phoneStr, 10);

        await Student.findOneAndUpdate(
          { email: emailStr },
          {
            name: name ? String(name).trim() : "",
            email: emailStr,
            phone: phoneStr,
            enrollmentNumber: enrollmentStr,
            semester: semester,
            password: hashedPassword,
          },
          { upsert: true, new: true }
        );

        processedCount++;
      }
    }

    res.json({
      message: "Student Excel uploaded successfully",
      studentsProcessed: processedCount,
    });
  } catch (err) {
    console.error("Excel Upload Error:", err);
    res.status(500).json({
      message: "Failed to upload student Excel",
    });
  }
};

/**
 * Fetch all students (Support Dashboard)
 */
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find({})
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (err) {
    console.error("Fetch students error:", err);
    res.status(500).json({
      message: "Error fetching students",
    });
  }
};
