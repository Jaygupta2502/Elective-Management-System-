import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Users, Search, GraduationCap, FileText, Download } from "lucide-react";
import { StudentReportDialog } from "./StudentReportDialog";
import * as XLSX from 'xlsx';

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    select: () => ({
      order: () => ({
        data: [],
        error: null,
      }),
      eq: () => ({
        data: [],
        error: null,
      }),
    }),
  }),
};


interface StudentProfile {
  id: string;
  full_name: string;
  enrollment_id: string | null;
  semester: string | null;
  tcs_room: string | null;
  created_at: string;
  enrollment_count?: number;
}

export const StudentListTab = () => {
  const { toast } = useToast();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [semesterFilter, setSemesterFilter] = useState<string>("all");
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      // Supabase removed — mock empty student list
const profiles: StudentProfile[] = [];
const error = null;

      if (error) throw error;

      // Get enrollment counts for each student
      // Supabase removed — mock no enrollments
const enrollments: any[] = [];
const enrollError = null;


      if (enrollError) throw enrollError;

      const enrollmentCounts = enrollments?.reduce((acc, e) => {
        acc[e.student_id] = (acc[e.student_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const studentsWithCounts = (profiles || []).map(p => ({
        ...p,
        enrollment_count: enrollmentCounts[p.id] || 0,
      }));

      setStudents(studentsWithCounts);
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

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.enrollment_id?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    
    const matchesSemester = 
      semesterFilter === "all" || student.semester === semesterFilter;

    return matchesSearch && matchesSemester;
  });

  const uniqueSemesters = [...new Set(students.map(s => s.semester).filter(Boolean))] as string[];

  const openStudentReport = (student: StudentProfile) => {
    setSelectedStudent(student);
    setReportDialogOpen(true);
  };

  const exportToExcel = () => {
    const exportData = filteredStudents.map(student => ({
      'Full Name': student.full_name,
      'Enrollment ID': student.enrollment_id || 'N/A',
      'Semester': student.semester || 'N/A',
      'TCS Room': student.tcs_room || 'N/A',
      'Enrollments': student.enrollment_count || 0,
      'Registered On': new Date(student.created_at).toLocaleDateString(),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `students_list_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: "Export Complete",
      description: `Exported ${exportData.length} students to Excel`,
    });
  };

  if (loading) {
    return <div className="text-center py-8">Loading students...</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Student Directory</p>
                <p className="text-sm text-muted-foreground">
                  {filteredStudents.length} of {students.length} students
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Semesters" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {uniqueSemesters.map(sem => (
                    <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={exportToExcel} className="gap-2">
                <Download className="h-4 w-4" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No students found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold">{student.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {student.enrollment_id || 'No ID'} 
                      {student.semester && ` • ${student.semester}`}
                      {student.tcs_room && ` • Room: ${student.tcs_room}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={student.enrollment_count ? "default" : "secondary"}>
                      {student.enrollment_count || 0} enrollments
                    </Badge>
                    {student.semester && (
                      <Badge variant="outline">{student.semester}</Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openStudentReport(student)}
                      className="gap-1"
                    >
                      <FileText className="h-4 w-4" />
                      Report
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <StudentReportDialog
        student={selectedStudent}
        open={reportDialogOpen}
        onOpenChange={setReportDialogOpen}
      />
    </div>
  );
};
