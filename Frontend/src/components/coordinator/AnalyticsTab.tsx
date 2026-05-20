import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BarChart3, Users, BookOpen, TrendingUp, GraduationCap, Award } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface SemesterStats {
  semester: string;
  totalStudents: number;
  enrolledStudents: number;
  enrollmentRate: number;
  avgMarks: number | null;
}

interface ElectiveStats {
  courseName: string;
  courseCode: string;
  enrollments: number;
  avgMarks: number | null;
}

interface GradeDistribution {
  grade: string;
  count: number;
  color: string;
}

const GRADE_COLORS = {
  'A+': '#22c55e',
  'A': '#16a34a',
  'B+': '#3b82f6',
  'B': '#2563eb',
  'C+': '#f59e0b',
  'C': '#d97706',
  'D': '#f97316',
  'F': '#ef4444',
};

const getGrade = (marks: number): string => {
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B+';
  if (marks >= 60) return 'B';
  if (marks >= 50) return 'C+';
  if (marks >= 40) return 'C';
  if (marks >= 33) return 'D';
  return 'F';
};

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        data: [],
        error: null,
      }),
    }),
  }),
};


export const AnalyticsTab = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [semesterStats, setSemesterStats] = useState<SemesterStats[]>([]);
  const [electiveStats, setElectiveStats] = useState<ElectiveStats[]>([]);
  const [gradeDistribution, setGradeDistribution] = useState<GradeDistribution[]>([]);
  const [totalStats, setTotalStats] = useState({
    totalStudents: 0,
    totalEnrollments: 0,
    totalElectives: 0,
    avgMarks: 0,
  });

  useEffect(() => {
    fetchAnalytics();
  }, [selectedSemester]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch all profiles for student count
      // Supabase removed — mock profiles list
const profiles: { id: string; semester: string | null }[] = [];
const profilesError = null;

      
      if (profilesError) throw profilesError;

      // Fetch all enrollments with marks
     // Supabase removed — mock enrollments
const enrollments: any[] = [];
const enrollmentsError = null;


      // Fetch total electives
      // Supabase removed — mock electives
const electives: any[] = [];
const electivesError = null;

      
      if (electivesError) throw electivesError;

      // Calculate semester-wise stats
      const semesterMap = new Map<string, { enrolled: Set<string>; marks: number[]; total: number }>();
      const semesters = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'];
      
      semesters.forEach(sem => {
        semesterMap.set(sem, { enrolled: new Set(), marks: [], total: 0 });
      });

      // Count students per semester
      profiles?.forEach(profile => {
        if (profile.semester) {
          const stats = semesterMap.get(profile.semester);
          if (stats) {
            stats.total++;
          }
        }
      });

      // Process enrollments
      const enrollmentTyped = enrollments as unknown as Array<{
        student_id: string;
        semester: string;
        marks: number | null;
        electives: { course_code: string; course_name: string };
      }>;

      enrollmentTyped?.forEach(enrollment => {
        const stats = semesterMap.get(enrollment.semester);
        if (stats) {
          stats.enrolled.add(enrollment.student_id);
          if (enrollment.marks !== null) {
            stats.marks.push(enrollment.marks);
          }
        }
      });

      const semesterStatsArray: SemesterStats[] = semesters
        .filter(sem => (semesterMap.get(sem)?.total || 0) > 0 || (semesterMap.get(sem)?.enrolled.size || 0) > 0)
        .map(semester => {
          const stats = semesterMap.get(semester)!;
          return {
            semester,
            totalStudents: stats.total,
            enrolledStudents: stats.enrolled.size,
            enrollmentRate: stats.total > 0 ? Math.round((stats.enrolled.size / stats.total) * 100) : 0,
            avgMarks: stats.marks.length > 0 
              ? Math.round(stats.marks.reduce((a, b) => a + b, 0) / stats.marks.length * 10) / 10 
              : null,
          };
        });

      setSemesterStats(semesterStatsArray);

      // Calculate elective-wise stats
      const electiveMap = new Map<string, { name: string; code: string; count: number; marks: number[] }>();
      
      enrollmentTyped?.forEach(enrollment => {
        if (enrollment.electives) {
          const key = enrollment.electives.course_code;
          if (!electiveMap.has(key)) {
            electiveMap.set(key, {
              name: enrollment.electives.course_name,
              code: enrollment.electives.course_code,
              count: 0,
              marks: [],
            });
          }
          const stats = electiveMap.get(key)!;
          stats.count++;
          if (enrollment.marks !== null) {
            stats.marks.push(enrollment.marks);
          }
        }
      });

      const electiveStatsArray: ElectiveStats[] = Array.from(electiveMap.values())
        .map(stats => ({
          courseName: stats.name,
          courseCode: stats.code,
          enrollments: stats.count,
          avgMarks: stats.marks.length > 0 
            ? Math.round(stats.marks.reduce((a, b) => a + b, 0) / stats.marks.length * 10) / 10 
            : null,
        }))
        .sort((a, b) => b.enrollments - a.enrollments)
        .slice(0, 10);

      setElectiveStats(electiveStatsArray);

      // Calculate grade distribution
      const gradeMap = new Map<string, number>();
      Object.keys(GRADE_COLORS).forEach(grade => gradeMap.set(grade, 0));

      enrollmentTyped?.forEach(enrollment => {
        if (enrollment.marks !== null) {
          const grade = getGrade(enrollment.marks);
          gradeMap.set(grade, (gradeMap.get(grade) || 0) + 1);
        }
      });

      const gradeDistArray: GradeDistribution[] = Array.from(gradeMap.entries())
        .filter(([_, count]) => count > 0)
        .map(([grade, count]) => ({
          grade,
          count,
          color: GRADE_COLORS[grade as keyof typeof GRADE_COLORS],
        }));

      setGradeDistribution(gradeDistArray);

      // Calculate totals
      const allMarks = enrollmentTyped?.filter(e => e.marks !== null).map(e => e.marks!) || [];
      setTotalStats({
        totalStudents: profiles?.length || 0,
        totalEnrollments: enrollmentTyped?.length || 0,
        totalElectives: electives?.length || 0,
        avgMarks: allMarks.length > 0 
          ? Math.round(allMarks.reduce((a, b) => a + b, 0) / allMarks.length * 10) / 10 
          : 0,
      });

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

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filter */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Student Analytics</p>
                <p className="text-sm text-muted-foreground">
                  View semester-wise enrollment and marks statistics
                </p>
              </div>
            </div>
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'].map(sem => (
                  <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStats.totalStudents}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-secondary/10">
                <GraduationCap className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStats.totalEnrollments}</p>
                <p className="text-sm text-muted-foreground">Enrollments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-500/10">
                <BookOpen className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStats.totalElectives}</p>
                <p className="text-sm text-muted-foreground">Active Electives</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-yellow-500/10">
                <Award className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStats.avgMarks || '-'}</p>
                <p className="text-sm text-muted-foreground">Avg Marks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Semester-wise Enrollment Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Semester-wise Enrollment
            </CardTitle>
          </CardHeader>
          <CardContent>
            {semesterStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={semesterStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="semester" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="enrolledStudents" fill="hsl(var(--primary))" name="Enrolled" />
                  <Bar dataKey="totalStudents" fill="hsl(var(--muted))" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Grade Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Grade Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {gradeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={gradeDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ grade, count }) => `${grade}: ${count}`}
                    outerRadius={100}
                    dataKey="count"
                  >
                    {gradeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No marks data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Semester Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Semester-wise Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Semester</th>
                  <th className="text-center py-3 px-4">Total Students</th>
                  <th className="text-center py-3 px-4">Enrolled</th>
                  <th className="text-center py-3 px-4">Enrollment Rate</th>
                  <th className="text-center py-3 px-4">Avg Marks</th>
                </tr>
              </thead>
              <tbody>
                {semesterStats.map((stat) => (
                  <tr key={stat.semester} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{stat.semester}</td>
                    <td className="text-center py-3 px-4">{stat.totalStudents}</td>
                    <td className="text-center py-3 px-4">{stat.enrolledStudents}</td>
                    <td className="text-center py-3 px-4">
                      <Badge variant={stat.enrollmentRate >= 80 ? "default" : stat.enrollmentRate >= 50 ? "secondary" : "destructive"}>
                        {stat.enrollmentRate}%
                      </Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      {stat.avgMarks !== null ? (
                        <Badge variant="outline">{stat.avgMarks}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Top Electives */}
      <Card>
        <CardHeader>
          <CardTitle>Top Electives by Enrollment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {electiveStats.map((elective, index) => (
              <div 
                key={elective.courseCode} 
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <div>
                    <p className="font-medium">{elective.courseName}</p>
                    <p className="text-sm text-muted-foreground">{elective.courseCode}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">
                    <Users className="h-3 w-3 mr-1" />
                    {elective.enrollments}
                  </Badge>
                  {elective.avgMarks !== null && (
                    <Badge variant="outline">
                      Avg: {elective.avgMarks}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
