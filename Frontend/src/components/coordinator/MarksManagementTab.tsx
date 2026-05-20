import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface StudentRow {
  enrollment_no: string;
  name: string;
}

interface ElectiveReport {
  id: string;
  courseName: string;
  courseCode: string;
  totalStudents: number;
  students: StudentRow[];
}

export const MarksManagementTab = () => {
  const { toast } = useToast();
  const [electives, setElectives] = useState<ElectiveReport[]>([]);
  const [uploadingElectiveId, setUploadingElectiveId] = useState<string | null>(
    null
  );

  const token = localStorage.getItem("token");

  // =====================================
  // FETCH ELECTIVES (SAME AS REPORT TAB)
  // =====================================
  useEffect(() => {
    const fetchElectives = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/elective-reports/report",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) throw new Error("Failed to fetch electives");

        const data = await res.json();

        setElectives(
          data.map((e: any) => ({
            id: e.electiveId,
            courseName: e.electiveName,
            courseCode: e.courseCode ?? "—",
            totalStudents: e.total_students,
            students: e.students,
          }))
        );
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to load electives",
          variant: "destructive",
        });
      }
    };

    fetchElectives();
  }, []);

  // =====================================
  // HANDLE EXCEL UPLOAD (ELECTIVE-SAFE)
  // =====================================
  const handleExcelUpload = async (
    file: File,
    electiveId: string,
    courseName: string
  ) => {

    try {
      setUploadingElectiveId(electiveId);

      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<any>(sheet);

      if (!rows.length) {
        throw new Error("Excel file is empty");
      }

      let successCount = 0;

      for (const row of rows) {
  const enrollmentNumber =
    row["Enrollment Number"] ||
    row["Enrollment ID"] ||
    row["EnrollmentID"] ||
    row["enrollmentId"];

  if (!enrollmentNumber) {
    console.warn("⏭ Skipping row (no enrollment number):", row);
    continue;
  }

  console.log("Processing row:", {
    enrollmentNumber,
    electiveId,
  });
        await fetch(
          "http://localhost:5000/api/elective-enrollments/update-ca-marks",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              enrollmentNumber,
              electiveId, // 🔥 THIS IS THE KEY FIX
              ca1: Number(row["CA1"]) || 0,
              ca2: Number(row["CA2"]) || 0,
              ca3: Number(row["CA3"]) || 0,
              ca4: Number(row["CA4"]) || 0,
            }),
          }
        );

        successCount++;
      }

      toast({
        title: "Marks Uploaded",
        description: `${successCount} records updated for ${courseName}`,
      });
    } catch (error: any) {
      console.error("Marks upload error:", error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload marks",
        variant: "destructive",
      });
    } finally {
      setUploadingElectiveId(null);
    }
  };

  // =====================================
  // UI
  // =====================================
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Marks Management</h2>
        <p className="text-sm text-muted-foreground">
          Upload CA marks separately for each elective
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {electives.map((elective) => (
          <Card key={elective.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                {elective.courseName}
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Course Code: {elective.courseCode}
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm">
                Total Students: {elective.totalStudents}
              </p>

              <input
                type="file"
                accept=".xlsx,.xls"
                disabled={uploadingElectiveId === elective.id}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleExcelUpload(
                      file,
                      elective.id,
                      elective.courseName
                    );
                  }
                }}
                className="block text-sm"
              />

              <Button
                disabled={uploadingElectiveId === elective.id}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                {uploadingElectiveId === elective.id
                  ? "Uploading..."
                  : "Upload Marks"}
              </Button>

              <div className="text-xs text-muted-foreground">
                <p className="font-medium">Required Excel Columns:</p>
                <ul className="list-disc ml-5 mt-1">
                  <li>Enrollment Number</li>
                  <li>CA1</li>
                  <li>CA2</li>
                  <li>CA3</li>
                  <li>CA4</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
