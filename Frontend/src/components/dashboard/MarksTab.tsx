import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, TrendingUp, FileText, Percent, BarChart3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface MarksData {
  id: string;
  semester: string;
  marks: number | null;
  bucket_name: string;
  elective: {
    course_code: string;
    course_name: string;
    category: string;
  };
}

interface MarksTabProps {
  marksData: MarksData[];
  maxMarks?: number;
}

export const MarksTab = ({ marksData, maxMarks = 100 }: MarksTabProps) => {
  if (marksData.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No marks available yet. Results will be published at the end of the semester.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const marksWithValues = marksData.filter(m => m.marks !== null);
  const totalMarks = marksWithValues.reduce((sum, item) => sum + (item.marks || 0), 0);
  const maxPossibleMarks = marksWithValues.length * maxMarks;
  const averageMarks = marksWithValues.length > 0 ? (totalMarks / marksWithValues.length) : 0;
  const overallPercentage = maxPossibleMarks > 0 ? ((totalMarks / maxPossibleMarks) * 100) : 0;
  
  // Grade distribution
  const excellentCount = marksWithValues.filter(m => (m.marks || 0) >= 75).length;
  const passCount = marksWithValues.filter(m => (m.marks || 0) >= 50 && (m.marks || 0) < 75).length;
  const needsImprovementCount = marksWithValues.filter(m => (m.marks || 0) < 50).length;

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600' };
    if (percentage >= 80) return { grade: 'A', color: 'text-green-500' };
    if (percentage >= 70) return { grade: 'B+', color: 'text-blue-600' };
    if (percentage >= 60) return { grade: 'B', color: 'text-blue-500' };
    if (percentage >= 50) return { grade: 'C', color: 'text-yellow-600' };
    if (percentage >= 40) return { grade: 'D', color: 'text-orange-500' };
    return { grade: 'F', color: 'text-red-500' };
  };

  const overallGrade = getGrade(overallPercentage);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Electives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <p className="text-2xl font-bold">{marksData.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Marks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <p className="text-2xl font-bold">{totalMarks}<span className="text-sm text-muted-foreground">/{maxPossibleMarks}</span></p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Percentage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Percent className="h-5 w-5 text-primary" />
              <p className="text-2xl font-bold">{overallPercentage.toFixed(1)}%</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <p className={`text-2xl font-bold ${overallGrade.color}`}>{overallGrade.grade}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium">{overallPercentage.toFixed(1)}%</span>
            </div>
            <Progress value={overallPercentage} className="h-3" />
          </div>

          {/* Grade Distribution */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <p className="text-2xl font-bold text-green-600">{excellentCount}</p>
              <p className="text-sm text-muted-foreground">Excellent (≥75)</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-2xl font-bold text-yellow-600">{passCount}</p>
              <p className="text-sm text-muted-foreground">Pass (50-74)</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-2xl font-bold text-red-600">{needsImprovementCount}</p>
              <p className="text-sm text-muted-foreground">Needs Work (&lt;50)</p>
            </div>
          </div>

          {/* Average Stats */}
          <div className="flex justify-between items-center p-4 rounded-lg bg-muted/50">
            <div>
              <p className="text-sm text-muted-foreground">Class Average</p>
              <p className="text-lg font-semibold">{averageMarks.toFixed(1)} marks</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Average Percentage</p>
              <p className="text-lg font-semibold">{((averageMarks / maxMarks) * 100).toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Marks */}
      <Card>
        <CardHeader>
          <CardTitle>Semester Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {marksData.map((item) => {
              const percentage = item.marks !== null ? ((item.marks / maxMarks) * 100) : 0;
              const itemGrade = item.marks !== null ? getGrade(percentage) : null;
              
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold">{item.elective.course_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.elective.course_code} • {item.elective.category} • {item.bucket_name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Semester: {item.semester}</p>
                  </div>
                  <div className="text-right">
                    {item.marks !== null ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 justify-end">
                          <p className="text-3xl font-bold text-primary">{item.marks}</p>
                          <span className="text-sm text-muted-foreground">/{maxMarks}</span>
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <Badge variant="outline" className="text-xs">
                            {percentage.toFixed(1)}%
                          </Badge>
                          <Badge className={itemGrade ? itemGrade.color : ''} variant={item.marks >= 75 ? "default" : item.marks >= 50 ? "secondary" : "destructive"}>
                            {itemGrade?.grade}
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <Badge variant="outline">Pending</Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};