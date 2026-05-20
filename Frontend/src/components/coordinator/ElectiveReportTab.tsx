import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, Users, BookOpen } from "lucide-react";
import * as XLSX from "xlsx";

interface StudentRow {
  name: string;
  enrollment_no: string;
  semester: string | number;
  email: string;
  phone: string;
}

interface ElectiveReport {
  id: string;
  courseName: string;
  courseCode: string;
  bucket: string;
  maxSeats: number | null;
  totalStudents: number;
  students: StudentRow[];
}

export const ElectiveReportTab = () => {
  const [reports, setReports] = useState<ElectiveReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchElectiveReports();
  }, []);

  // ================= FETCH & NORMALIZE =================
  const fetchElectiveReports = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(
      "http://localhost:5000/api/elective-reports/report",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch elective reports");
    }

    const data = await res.json();

    // 🔴 IMPORTANT: backend returns ARRAY
    if (!Array.isArray(data)) {
      console.error("Unexpected API response:", data);
      setReports([]);
    } else {
      setReports(
  data.map((e: any) => ({
    id: e.electiveId,

    // ✅ FIXED FIELD NAMES
    courseName: e.electiveName || "Unnamed Elective",

    // Backend does NOT send courseCode yet
    // so keep placeholder until you add it later
    courseCode: e.courseCode ?? "—",

    bucket: e.bucket ?? "—",
    maxSeats: e.maxSeats ?? null,

    totalStudents: e.total_students ?? 0,
    students: e.students ?? [],
  }))
);

    }
  } catch (error) {
    console.error("Report Fetch Error:", error);
    setReports([]); // ✅ prevent infinite loading
  } finally {
    setLoading(false); // 🔥 THIS WAS NOT BEING HIT BEFORE
  }
};



  // ================= EXPORT EXCEL =================
  const exportElectiveExcel = (elective: ElectiveReport) => {
    const excelData = elective.students.map((s, index) => ({
      "Sr No": index + 1,
      "Student Name": s.name,
      "Enrollment ID": s.enrollment_no,
      Semester: s.semester,
      Email: s.email,
      Phone: s.phone,
      CA1: "",
      CA2: "",
      CA3: "",
      CA4: "",
      "Internal Total": "",
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, `${elective.courseCode}_students.xlsx`);
  };

  // ================= UI =================
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading elective reports…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-semibold">Elective Reports</h2>
        <p className="text-sm text-muted-foreground">
          Elective-wise enrollment overview
        </p>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {reports.map((e) => (
          <Card key={e.id} className="hover:shadow-md transition">
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    {e.courseName}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Course Code:{" "}
                    <span className="font-medium text-foreground">
                      {e.courseCode}
                    </span>
                  </p>
                </div>

                <Badge variant="secondary">{e.bucket}</Badge>
              </div>
            </CardHeader>

            <Separator />

            <CardContent className="space-y-4 pt-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  <Users className="h-3 w-3 mr-1" />
                  {e.totalStudents}
                  {e.maxSeats ? ` / ${e.maxSeats}` : ""} enrolled
                </Badge>

                {e.maxSeats && (
                  <Badge variant="outline">
                    Max Seats: {e.maxSeats}
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Total Students:{" "}
                  <span className="font-medium text-foreground">
                    {e.totalStudents}
                  </span>
                </p>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={e.totalStudents === 0}
                  onClick={() => exportElectiveExcel(e)}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>

              {e.totalStudents === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  No students have enrolled yet.
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
