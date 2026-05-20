import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Calendar, Clock } from "lucide-react";

interface Enrollment {
  id: string;
  bucket_name: string;
  status: string;
  enrolled_at: string;
  submitted_at: string | null;
  elective: {
    course_code: string;
    course_name: string;
    category: string;
    level: string;
  };
}

interface EnrollmentsTabProps {
  enrollments: Enrollment[];
}

export const EnrollmentsTab = ({ enrollments }: EnrollmentsTabProps) => {
  if (enrollments.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No enrollments yet. Select your electives to get started!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {enrollments.map((enrollment) => (
        <Card key={enrollment.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{enrollment.elective.course_name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {enrollment.elective.course_code} • {enrollment.elective.category}
                </p>
              </div>
              <Badge variant={enrollment.status === 'enrolled' ? 'default' : 'secondary'}>
                {enrollment.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1 flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  Basket
                </p>
                <p className="font-medium">{enrollment.bucket_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1 flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Level
                </p>
                <p className="font-medium">{enrollment.elective.level}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1 flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Enrolled On
                </p>
                <p className="font-medium">
                  {new Date(enrollment.enrolled_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};