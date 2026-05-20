import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Download, Users, BookOpen, Plus, Pencil, Trash2 } from "lucide-react";

interface Elective {
  id: string;
  course_code: string;
  course_name: string;
  bucket_name: string;
  category?: string;
  max_seats: number | null;
  enrolled_count?: number;
  available_from?: string;
  available_until?: string;
  semester: number; 
  sr_no?: number;
}

interface ElectiveForm {
  course_code: string;
  course_name: string;
  bucket_name: string;
  category: "Design" | "Art" | "Technology" | "Skill";
  sr_no: number;
  max_seats: number | null;
  available_from: string;
  semester: number; 
  available_until: string;
}

const defaultForm: ElectiveForm = {
  course_code: "",
  course_name: "",
  bucket_name: "B1",
  category: "Technology",
  sr_no: 1,
  max_seats: null,
  available_from: "",
  semester: 1,
  available_until: "",
};

export const ElectivesManagementTab = () => {
  const { toast } = useToast();
  const [electives, setElectives] = useState<Elective[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ElectiveForm>(defaultForm);

  useEffect(() => {
    fetchElectives();
  }, []);

  // ---------------- FETCH ELECTIVES ----------------
  const fetchElectives = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/electives", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      setElectives(
        Array.isArray(data)
          ? data.map((e: any) => ({
              id: e._id,
              course_code: e.course_code || e.courseCode,
              course_name: e.course_name || e.courseName,
              bucket_name: e.bucket_name || e.bucket,
              category: e.category,
              max_seats: e.max_seats ?? e.maxSeats ?? null,
              enrolled_count: e.enrolled_count ?? 0,
              available_from: e.available_from || e.availableFrom,
              available_until: e.available_until || e.availableUntil,
              sr_no: e.sr_no || e.srNo,
            }))
          : []
      );
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // ---------------- SAVE ELECTIVE ----------------
  const handleSave = async () => {
    if (!form.course_code || !form.course_name) {
      toast({ title: "Validation Error", description: "Course code & name required", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await fetch("http://localhost:5000/api/electives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseCode: form.course_code,
          courseName: form.course_name,
          bucket: form.bucket_name,
          category: form.category,
          srNo: form.sr_no,
          maxSeats: form.max_seats,
          availableFrom: form.available_from,
          semester: form.semester,
          availableUntil: form.available_until,
        }),
      });

      toast({ title: "Success", description: "Elective saved successfully" });
      setDialogOpen(false);
      setForm(defaultForm);
      fetchElectives();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  // ---------------- GROUP BY BUCKET ----------------
  const grouped = electives.reduce((acc, e) => {
    if (!acc[e.bucket_name]) acc[e.bucket_name] = [];
    acc[e.bucket_name].push(e);
    return acc;
  }, {} as Record<string, Elective[]>);

  if (loading) return <div className="text-center py-10">Loading electives…</div>;

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Electives Management</h2>
          <p className="text-sm text-muted-foreground">View and manage all electives</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Elective
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Elective</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Course Code</Label>
                  <Input value={form.course_code} onChange={(e) => setForm({ ...form, course_code: e.target.value })} />
                </div>
                <div>
                  <Label>Sr No</Label>
                  <Input type="number" value={form.sr_no} onChange={(e) => setForm({ ...form, sr_no: +e.target.value })} />
                </div>
              </div>

              <div>
                <Label>Course Name</Label>
                <Input value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} />
              </div>

              <div>
  <Label>Semester</Label>
  <Input
    type="number"
    min={1}
    max={8}
    value={form.semester}
    onChange={(e) =>
      setForm({ ...form, semester: Number(e.target.value) })
    }
  />
</div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Bucket</Label>
                  <Select value={form.bucket_name} onValueChange={(v) => setForm({ ...form, bucket_name: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="B1">B1 – Level I</SelectItem>
                      <SelectItem value="B2">B2 – Level II</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as any })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Technology">Technology</SelectItem>
                      <SelectItem value="Design">Design</SelectItem>
                      <SelectItem value="Art">Art</SelectItem>
                      <SelectItem value="Skill">Skill</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Available From</Label>
                  <Input type="datetime-local" value={form.available_from} onChange={(e) => setForm({ ...form, available_from: e.target.value })} />
                </div>
                <div>
                  <Label>Available Until</Label>
                  <Input type="datetime-local" value={form.available_until} onChange={(e) => setForm({ ...form, available_until: e.target.value })} />
                </div>
              </div>

              <Button className="w-full" onClick={handleSave}>Save Elective</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ELECTIVES */}
      {Object.entries(grouped).map(([bucket, list]) => (
        <Card key={bucket}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              {bucket} – {bucket === "B1" ? "Level I" : "Level II"}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {list.map((e) => (
              <div key={e.id} className="rounded-xl border p-5 hover:bg-muted/40 transition">
                <div className="flex justify-between items-start gap-6">
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{e.course_name}</h3>

                    <div className="text-sm text-muted-foreground space-y-1">
                      <p><span className="font-medium text-foreground">Course Code:</span> {e.course_code}</p>
                      <p>
  <span className="font-medium text-foreground">Semester:</span>{" "}
  {e.semester}
</p>
                      <p><span className="font-medium text-foreground">Category:</span> {e.category || "—"}</p>
                      <p><span className="font-medium text-foreground">Bucket:</span> {e.bucket_name}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge variant="secondary">
                        <Users className="h-3 w-3 mr-1" />
                        {e.enrolled_count || 0}{e.max_seats ? ` / ${e.max_seats}` : ""} enrolled
                      </Badge>

                      {e.max_seats && (
                        <Badge variant="outline">Max Seats: {e.max_seats}</Badge>
                      )}

                      {e.available_from && e.available_until && (
                        <Badge variant="outline">
                          {new Date(e.available_from).toLocaleDateString()} – {new Date(e.available_until).toLocaleDateString()}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Download className="h-4 w-4" /> Export
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
