import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, BookOpen, Users, BarChart3, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import  ProtectedRoute  from "@/components/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import { ElectivesManagementTab } from "@/components/coordinator/ElectivesManagementTab";
import { MarksManagementTab } from "@/components/coordinator/MarksManagementTab";
import { StudentListTab } from "@/components/coordinator/StudentListTab";
import { AnalyticsTab } from "@/components/coordinator/AnalyticsTab";
import { ElectiveReportTab } from "@/components/coordinator/ElectiveReportTab";

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({
          data: null,
          error: null,
        }),
      }),
    }),
  }),
};

const CoordinatorDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isCoordinator, setIsCoordinator] = useState(false);

  useEffect(() => {
    checkRole();
  }, [user]);

  const checkRole = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    navigate("/auth");
    return;
  }

  const payload = JSON.parse(atob(token.split(".")[1]));

  if (payload.role !== "coordinator") {
    toast({
      title: "Access Denied",
      description: "You don't have coordinator permissions",
      variant: "destructive",
    });
    navigate("/student-dashboard");
    return;
  }

  setIsCoordinator(true);
  setLoading(false);
};


  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isCoordinator) {
    return null;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
        <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary via-primary/90 to-secondary p-8 rounded-2xl shadow-2xl text-white backdrop-blur-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-3">
                <h1 className="text-4xl font-bold tracking-tight">
                  Coordinator Dashboard 🎓
                </h1>
                <p className="text-white/80 text-lg">
                  Manage electives, students, and academic records
                </p>
              </div>
              <Button 
                variant="outline" 
                className="gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue="electives" className="w-full">
            <TabsList className="grid w-full grid-cols-5 h-auto p-1.5 bg-muted/50 rounded-xl shadow-sm">
              <TabsTrigger 
                value="electives" 
                className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-3 transition-all"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Electives</span>
              </TabsTrigger>
              <TabsTrigger 
                value="students" 
                className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-3 transition-all"
              >
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Students</span>
              </TabsTrigger>
              <TabsTrigger 
  value="elective-reports" 
  className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-3 transition-all"
>
  <Users className="h-4 w-4" />
  <span className="hidden sm:inline font-medium">Elective Reports</span>
</TabsTrigger>
              <TabsTrigger 
                value="marks" 
                className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-3 transition-all"
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Marks</span>
              </TabsTrigger>
              <TabsTrigger 
                value="analytics" 
                className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-3 transition-all"
              >
                <TrendingUp className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Analytics</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="electives" className="mt-6">
              <ElectivesManagementTab />
            </TabsContent>

            <TabsContent value="students" className="mt-6">
              <StudentListTab />
            </TabsContent>
            <TabsContent value="elective-reports" className="mt-6">
  <ElectiveReportTab />
</TabsContent>
            <TabsContent value="marks" className="mt-6">
              <MarksManagementTab />
            </TabsContent>

            <TabsContent value="analytics" className="mt-6">
              <AnalyticsTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default CoordinatorDashboard;
