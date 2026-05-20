import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, Calendar, Home, Edit2, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProfileTabProps {
  profile: {
    full_name: string;
    enrollment_id: string | null;
    semester: string | null;
    tcs_room: string | null;
  } | null;
  email: string | undefined;
  userId: string;
  onUpdate: () => void;
}

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  from: () => ({
    update: () => ({
      eq: () => ({
        error: null, // mock update success
      }),
    }),
  }),
  storage: {
    from: () => ({
      upload: async () => ({
        error: null, // mock upload success
      }),
      getPublicUrl: () => ({
        data: { publicUrl: "https://fakeurl.com/avatar.png" }, // mock avatar URL
      }),
    }),
  },
};

export const ProfileTab = ({ profile, email, userId, onUpdate }: ProfileTabProps) => {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    semester: profile?.semester || '',
    tcs_room: profile?.tcs_room || '',
  });

 const handleSave = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Authentication token missing");
    }

    const res = await fetch(
      "http://localhost:5000/api/students/me",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.full_name, // ✅ ONLY NAME IS UPDATED
        }),
      }
    );

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Failed to update profile");
    }

    toast({
      title: "Success",
      description: "Profile updated successfully",
    });

    setIsEditing(false);
    onUpdate(); // 🔁 re-fetch profile from backend
  } catch (error: any) {
    toast({
      title: "Error",
      description: error.message,
      variant: "destructive",
    });
  }
};



  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Personal Information
            </CardTitle>
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                <Edit2 className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={handleSave} size="sm">
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button onClick={() => setIsEditing(false)} variant="outline" size="sm">
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Full Name
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                ) : (
                  <p className="font-semibold text-lg">{profile?.full_name || 'Not set'}</p>
                )}
              </div>
              <div>
                <Label className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <p className="font-semibold">{email || 'Not available'}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Enrollment ID
                </Label>
                <p className="font-semibold">{profile?.enrollment_id || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Current Semester
                </Label>
                <Badge variant="secondary" className="text-base">
  {profile?.semester || "Not set"}
</Badge>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  TCS Room
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.tcs_room}
                    onChange={(e) => setFormData({ ...formData, tcs_room: e.target.value })}
                  />
                ) : (
                  <p className="font-semibold">{profile?.tcs_room || 'Not assigned'}</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About Elective Selection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            <strong>Level I (Basket 1):</strong> For Semester 5 & 6 (3rd Year Students)
          </p>
          <p>
            <strong>Level II (Basket 2):</strong> For Semester 7, 8 & 9
          </p>
          <p className="text-foreground font-medium pt-2">
            You can select multiple electives from each basket. You have 5 attempts to submit your choices within the given deadline.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};