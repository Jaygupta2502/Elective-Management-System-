import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, User, BookOpen, History, Award } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import { ProfileTab } from "@/components/dashboard/ProfileTab";
import { ElectiveSelectionTab } from "@/components/dashboard/ElectiveSelectionTab";
import { EnrollmentsTab } from "@/components/dashboard/EnrollmentsTab";
import { MarksTab } from "@/components/dashboard/MarksTab";

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        order: () => ({
          limit: () => ({
            data: [],
            error: null,
          }),
          data: [],
          error: null,
        }),
        maybeSingle: () => ({
          data: null,
          error: null,
        }),
        data: [],
        error: null,
      }),
    }),
  }),
};

interface Elective {
  id: string;
  course_code: string;
  course_name: string;
  category: string;
  level: string;
  bucket_name: string;
  max_seats: number | null;
  available_from: string | null;
  available_until: string | null;
  is_active: boolean;
}

interface Profile {
  full_name: string;
  enrollment_id: string | null;
  semester: string | null;
  tcs_room: string | null;
  avatar_url: string | null;
}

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

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [electives, setElectives] = useState<Elective[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [marksData, setMarksData] = useState<MarksData[]>([]);
  const [currentSelections, setCurrentSelections] = useState<Record<string, string>>({});
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, [user, toast]);

  const fetchAllData = async () => {
    if (!user) return;

    try {
      // --- Supabase Removed: Provide Mock Data ---

      // Profile mock
      const token = localStorage.getItem("token");

const profileRes = await fetch(
  "http://localhost:5000/api/students/me",
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

if (!profileRes.ok) throw new Error("Failed to load profile");

const profileData = await profileRes.json();

setProfile({
  full_name: profileData.name || null,
  enrollment_id: profileData.enrollmentNumber || null,
  semester: profileData.semester != null
    ? String(profileData.semester)
    : null,
  tcs_room: null,
});

      // Electives mock
      setElectives([]);

      // Enrollments mock
      setEnrollments([]);

      // Marks mock
      // 🔥 Fetch student marks (REAL DATA)
const marksRes = await fetch(
  "http://localhost:5000/api/student/marks",
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

if (!marksRes.ok) {
  throw new Error("Failed to load marks");
}

const marks = await marksRes.json();
setMarksData(marks);

      // Attempts
      setAttemptsUsed(0);

      // Selections
      setCurrentSelections({});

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

  const handleEnroll = async (selectedElectives: any[]) => {
  try {
    const token = localStorage.getItem("token");

    // ✅ Transform frontend selections → backend format
    const selections = selectedElectives.map((sel: any) => ({
      electiveId: sel.electiveId,
      bucket_name: sel.bucket_name,
      attempt_number: sel.attempt_number,
    }));

    const res = await fetch(
      "http://localhost:5000/api/elective-enrollments/submit",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          semester: profile?.semester,
          selections,
        }),
      }
    );

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Submission failed");
    }

    await fetchAllData();

    toast({
      title: "Success",
      description: "Electives submitted successfully",
    });
  } catch (error: any) {
    toast({
      title: "Submission failed",
      description: error.message,
      variant: "destructive",
    });
  }
};



  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-secondary/5">
        <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">

          {/* Header */}
          <div className="bg-gradient-to-r from-primary via-primary/90 to-secondary p-8 rounded-2xl shadow-2xl text-white backdrop-blur-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-3">
                <h1 className="text-4xl font-bold tracking-tight">
                  Welcome Back, {profile?.full_name || 'Student'}! 👋
                </h1>
                <div className="flex flex-wrap gap-2">
                  {profile?.enrollment_id && (
                    <Badge className="bg-white/20 text-white px-3 py-1">
                      📝 ID: {profile.enrollment_id}
                    </Badge>
                  )}
                  {profile?.semester && (
                    <Badge className="bg-white/20 text-white px-3 py-1">
                      📚 Sem: {profile.semester}
                    </Badge>
                  )}
                  {profile?.tcs_room && (
                    <Badge className="bg-white/20 text-white px-3 py-1">
                      🏫 TCS: {profile.tcs_room}
                    </Badge>
                  )}
                </div>
              </div>

              <Button 
                variant="outline" 
                className="gap-2 bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="profile" className="w-full">

            <TabsList className="grid w-full grid-cols-4 p-1.5 bg-muted/50 rounded-xl shadow-sm">
              <TabsTrigger value="profile" className="py-3">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="selection" className="py-3">
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Selection</span>
              </TabsTrigger>
              <TabsTrigger value="enrollments" className="py-3">
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">Enrollments</span>
              </TabsTrigger>
              <TabsTrigger value="marks" className="py-3">
                <Award className="h-4 w-4" />
                <span className="hidden sm:inline">Marks</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <ProfileTab 
                profile={profile} 
                email={user?.email}
                userId={user?.id || ""}
                onUpdate={fetchAllData}
              />
            </TabsContent>

            <TabsContent value="selection">
  <ElectiveSelectionTab 
    electives={electives}
    currentSelections={currentSelections}
    onEnroll={handleEnroll}   // ✅ FIXED
    attemptsUsed={attemptsUsed}
  />
</TabsContent>

            <TabsContent value="enrollments">
              <EnrollmentsTab enrollments={enrollments} />
            </TabsContent>

           <TabsContent value="marks">
  <MarksTab marksData={marksData} maxMarks={100} />
</TabsContent>

          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default StudentDashboard;
