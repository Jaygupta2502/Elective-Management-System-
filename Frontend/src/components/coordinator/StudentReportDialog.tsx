import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download, User, BookOpen, Award } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        order: () => ({
          data: [],
          error: null,
        }),
      }),
    }),
  }),
};

interface StudentElective {
  id: string;
  marks: number | null;
  semester: string;
  bucket_name: string;
  enrolled_at: string;
  status: string;
  electives: {
    course_code: string;
    course_name: string;
    category: string;
    level: string;
  };
}

interface StudentProfile {
  id: string;
  full_name: string;
  enrollment_id: string | null;
  semester: string | null;
  tcs_room: string | null;
}

interface StudentReportDialogProps {
  student: StudentProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const StudentReportDialog = ({ student, open, onOpenChange }: StudentReportDialogProps) => {
  const { toast } = useToast();
  const [electives, setElectives] = useState<StudentElective[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student && open) {
      fetchStudentElectives();
    }
  }, [student, open]);

  const fetchStudentElectives = async () => {
    if (!student) return;
    
    setLoading(true);
    try {
      // Supabase removed — using mock empty data
const data: StudentElective[] = [];
const error = null;

      if (error) throw error;
      setElectives(data as unknown as StudentElective[]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getGrade = (marks: number | null): string => {
    if (marks === null) return "N/A";
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B+";
    if (marks >= 60) return "B";
    if (marks >= 50) return "C";
    if (marks >= 40) return "D";
    return "F";
  };

  const calculateOverallStats = () => {
    const markedElectives = electives.filter(e => e.marks !== null);
    if (markedElectives.length === 0) return { average: 0, total: 0, count: 0 };
    
    const total = markedElectives.reduce((sum, e) => sum + (e.marks || 0), 0);
    return {
      average: total / markedElectives.length,
      total,
      count: markedElectives.length,
    };
  };

  const generatePDF = () => {
    if (!student) return;

    const doc = new jsPDF();
    const stats = calculateOverallStats();
    
    // Header
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Student Academic Report", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 28, { align: "center" });
    
    // Student Info Box
    doc.setDrawColor(100, 100, 100);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(14, 35, 182, 35, 3, 3, "FD");
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Student Information", 20, 45);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${student.full_name}`, 20, 55);
    doc.text(`Enrollment ID: ${student.enrollment_id || "N/A"}`, 20, 62);
    doc.text(`Current Semester: ${student.semester || "N/A"}`, 110, 55);
    doc.text(`TCS Room: ${student.tcs_room || "N/A"}`, 110, 62);

    // Stats Box
    doc.setFillColor(230, 240, 255);
    doc.roundedRect(14, 75, 182, 25, 3, 3, "FD");
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Performance Summary", 20, 85);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Total Electives: ${electives.length}`, 20, 93);
    doc.text(`Marked Electives: ${stats.count}`, 70, 93);
    doc.text(`Average Marks: ${stats.count > 0 ? stats.average.toFixed(2) : "N/A"}`, 130, 93);

    // Electives Table
    if (electives.length > 0) {
      autoTable(doc, {
        startY: 110,
        head: [["Course Code", "Course Name", "Category", "Semester", "Bucket", "Marks", "Grade"]],
        body: electives.map(e => [
          e.electives.course_code,
          e.electives.course_name,
          e.electives.category,
          e.semester,
          e.bucket_name,
          e.marks !== null ? e.marks.toString() : "Pending",
          getGrade(e.marks),
        ]),
        theme: "striped",
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 45 },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 },
          4: { cellWidth: 20 },
          5: { cellWidth: 20 },
          6: { cellWidth: 20 },
        },
      });
    } else {
      doc.setFontSize(12);
      doc.text("No elective enrollments found.", 105, 120, { align: "center" });
    }

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} of ${pageCount}`,
        105,
        doc.internal.pageSize.height - 10,
        { align: "center" }
      );
    }

    // Save
    doc.save(`student_report_${student.enrollment_id || student.id}.pdf`);
    
    toast({
      title: "Report Generated",
      description: "PDF report has been downloaded",
    });
  };

  if (!student) return null;

  const stats = calculateOverallStats();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Student Report
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Student Info */}
          <div className="p-4 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{student.full_name}</h3>
                <p className="text-sm text-muted-foreground">
                  {student.enrollment_id || "No ID"} • {student.semester || "No Semester"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Enrollment ID</p>
                <p className="font-medium">{student.enrollment_id || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Semester</p>
                <p className="font-medium">{student.semester || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">TCS Room</p>
                <p className="font-medium">{student.tcs_room || "N/A"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Electives</p>
                <p className="font-medium">{electives.length}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border bg-gradient-to-br from-primary/5 to-primary/10 text-center">
              <BookOpen className="h-5 w-5 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{electives.length}</p>
              <p className="text-sm text-muted-foreground">Enrolled</p>
            </div>
            <div className="p-4 rounded-lg border bg-gradient-to-br from-secondary/5 to-secondary/10 text-center">
              <Award className="h-5 w-5 mx-auto mb-2 text-secondary" />
              <p className="text-2xl font-bold">{stats.count}</p>
              <p className="text-sm text-muted-foreground">Marked</p>
            </div>
            <div className="p-4 rounded-lg border bg-gradient-to-br from-accent/5 to-accent/10 text-center">
              <FileText className="h-5 w-5 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.count > 0 ? stats.average.toFixed(1) : "N/A"}</p>
              <p className="text-sm text-muted-foreground">Avg. Marks</p>
            </div>
          </div>

          {/* Electives List */}
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Elective History
            </h4>
            
            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading...</p>
            ) : electives.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No electives enrolled</p>
            ) : (
              <div className="space-y-2">
                {electives.map((elective) => (
                  <div
                    key={elective.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{elective.electives.course_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {elective.electives.course_code} • {elective.electives.category} • {elective.semester}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{elective.bucket_name}</Badge>
                      {elective.marks !== null ? (
                        <Badge variant={elective.marks >= 50 ? "default" : "destructive"}>
                          {elective.marks} ({getGrade(elective.marks)})
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onClick={generatePDF} className="gap-2">
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
