import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, Users, UserPlus, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import ProtectedRoute  from "@/components/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const SupportDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSupport, setIsSupport] = useState(false);
  const [loading, setLoading] = useState(true);

  const [students, setStudents] = useState<any[]>([]);
  const [coordinators, setCoordinators] = useState<any[]>([]);

  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const [newCoordinator, setNewCoordinator] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
  });

  const [creatingCoordinator, setCreatingCoordinator] = useState(false);

  // Excel Upload States
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  // ROLE CHECK — Support User Validation
  useEffect(() => {
    checkRole();
  }, [user]);

 const checkRole = async () => {
  if (!user) return;

  const token = localStorage.getItem("token");
  if (!token) {
    navigate("/auth");
    return;
  }

  const payload = JSON.parse(atob(token.split(".")[1]));

  if (payload.role !== "support") {
    toast({
      title: "Access Denied",
      description: "You don't have support permissions",
      variant: "destructive",
    });
    navigate("/student-dashboard");
    return;
  }

  setIsSupport(true);
  await fetchStudents();
  await fetchCoordinators();
  setLoading(false);
};


  // FETCH REAL STUDENTS
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");

const res = await fetch("http://localhost:5000/api/support/students", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

      const data = await res.json();

if (Array.isArray(data)) {
  setStudents(data);
} else {
  setStudents([]);
}
    } catch (error) {
      console.log("Error loading students:", error);
    }
  };

  // FETCH REAL COORDINATORS
  const fetchCoordinators = async () => {
    try {
      const token = localStorage.getItem("token");

const res = await fetch("http://localhost:5000/api/coordinator/all", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
      const data = await res.json();

if (Array.isArray(data)) {
  setCoordinators(data);
} else {
  setCoordinators([]);
}

    } catch (error) {
      console.log("Error loading coordinators:", error);
    }
  };

  // EXCEL UPLOAD
  const handleExcelUpload = async () => {
    if (!file) {
      setUploadMessage("Please select an Excel file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setUploadMessage("");

    try {
      const token = localStorage.getItem("token");

const res = await fetch("http://localhost:5000/api/support/upload-students", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

      const data = await res.json();

      if (res.ok) {
        setUploadMessage("Upload successful! Students updated.");
        fetchStudents(); // refresh student list
      } else {
        setUploadMessage(data.message || "Upload failed.");
      }
    } catch (error) {
      setUploadMessage("Error connecting to backend.");
    }

    setUploading(false);
  };

  // CREATE COORDINATOR — REAL BACKEND
  const handleCreateCoordinator = async () => {
    const { name, email, password, department } = newCoordinator;

    if (!name || !email || !password || !department) {
      toast({
        title: "Validation Error",
        description: "Please fill all fields",
        variant: "destructive",
      });
      return;
    }

    setCreatingCoordinator(true);

    try {
      const res = await fetch("http://localhost:5000/api/coordinator/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCoordinator),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: "Error",
          description: data.message || "Could not create coordinator",
          variant: "destructive",
        });
        setCreatingCoordinator(false);
        return;
      }

      // Add to UI
      setCoordinators((prev) => [...prev, data.coordinator]);

      toast({
        title: "Success",
        description: "Coordinator created successfully",
      });

      setShowCreateDialog(false);
      setNewCoordinator({ name: "", email: "", password: "", department: "" });

    } catch (err) {
      toast({
        title: "Network Error",
        description: "Backend not reachable",
        variant: "destructive",
      });
    }

    setCreatingCoordinator(false);
  };

  // LOGOUT
  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-lg">Loading...</div>;
  }

  if (!isSupport) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-secondary/5">
        <div className="container mx-auto px-4 py-8 max-w-7xl space-y-8">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-primary via-primary/90 to-secondary p-8 rounded-2xl shadow-2xl text-white backdrop-blur-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-3">
                <h1 className="text-4xl font-bold tracking-tight">Support Dashboard 🛠️</h1>
                <p className="text-white/80 text-lg">Manage student accounts and coordinators</p>
              </div>

              <Button
                variant="outline"
                className="gap-2 bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </div>
          </div>

          {/* TABS */}
          <Tabs defaultValue="students" className="w-full">
            <TabsList className="grid grid-cols-2 w-full p-1.5 rounded-xl bg-muted/50 shadow-sm">
              <TabsTrigger value="students" className="py-3 gap-2">
                <Users className="h-4 w-4" /> Students
              </TabsTrigger>
              <TabsTrigger value="coordinators" className="py-3 gap-2">
                <Shield className="h-4 w-4" /> Coordinators
              </TabsTrigger>
            </TabsList>

            {/* STUDENTS TAB */}
            <TabsContent value="students" className="mt-6 space-y-4">
              <div className="p-4 border rounded-xl bg-white shadow-sm">
                <h2 className="text-xl font-semibold mb-3">Upload Student Excel</h2>

                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => e.target.files && setFile(e.target.files[0])}
                  className="block w-full mb-4 border p-2 rounded"
                />

                <Button
                  onClick={handleExcelUpload}
                  disabled={uploading}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  {uploading ? "Uploading..." : "Upload Excel File"}
                </Button>

                {uploadMessage && (
                  <p className="mt-3 text-blue-600 font-medium">{uploadMessage}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((stu) => (
                  <div key={stu._id || stu.email} className="p-4 rounded-xl border bg-card shadow-sm">
                    <h3 className="text-lg font-semibold">{stu.name}</h3>
                    <p className="text-sm text-muted-foreground">Email: {stu.email}</p>
                    <p className="text-sm text-muted-foreground">Phone: {stu.phone}</p>
                    <p className="text-sm text-muted-foreground">Enrollment: {stu.enrollmentNumber}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* COORDINATORS TAB */}
            <TabsContent value="coordinators" className="mt-6 space-y-4">
              <Button className="mb-4 gap-2" onClick={() => setShowCreateDialog(true)}>
                <UserPlus className="h-4 w-4" /> Add Coordinator
              </Button>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {coordinators.map((coord) => (
                  <div key={coord._id || coord.email} className="p-4 rounded-xl border bg-card shadow-sm">
                    <h3 className="text-lg font-semibold">{coord.name}</h3>
                    <p className="text-sm text-muted-foreground">Email: {coord.email}</p>
                    <p className="text-sm text-muted-foreground">Department: {coord.department}</p>
                    <p className="text-sm text-primary font-medium">Coordinator</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* CREATE COORDINATOR DIALOG */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Coordinator</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              placeholder="Full Name"
              value={newCoordinator.name}
              onChange={(e) => setNewCoordinator({ ...newCoordinator, name: e.target.value })}
            />
            <Input
              placeholder="Email"
              value={newCoordinator.email}
              onChange={(e) => setNewCoordinator({ ...newCoordinator, email: e.target.value })}
            />
            <Input
              placeholder="Password"
              type="password"
              value={newCoordinator.password}
              onChange={(e) => setNewCoordinator({ ...newCoordinator, password: e.target.value })}
            />
            <Input
              placeholder="Department"
              value={newCoordinator.department}
              onChange={(e) => setNewCoordinator({ ...newCoordinator, department: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button disabled={creatingCoordinator} onClick={handleCreateCoordinator}>
              {creatingCoordinator ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ProtectedRoute>
  );
};

export default SupportDashboard;
