import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Clock, Users, CheckCircle2, Circle, Sparkles, BookOpen } from "lucide-react";

interface Elective {
  id: string;
  course_code: string;
  course_name: string;
  category: string;
  bucket_name: string;
  max_seats: number | null;
  enrolled_count?: number;
  available_from?: string | null;
  available_until?: string | null;
  is_active: boolean;
  is_full?: boolean;
}

interface ElectiveSelectionTabProps {
  onEnroll: (selectedElectives: string[]) => void;
  attemptsUsed?: number;
}


export const ElectiveSelectionTab = ({ currentSelections, onEnroll, attemptsUsed = 0 }: ElectiveSelectionTabProps) => {
  const { toast } = useToast();
  const [electives, setElectives] = useState<Elective[]>([]);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const attemptsRemaining = 5 - attemptsUsed;

  useEffect(() => {
    const fetchElectives = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/electives", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch electives");

        const data = await res.json();
        setElectives(
          Array.isArray(data)
            ? data.map((e: any) => ({
                id: e._id,
                course_code: e.courseCode,
                course_name: e.courseName,
                category: e.category,
                bucket_name: e.bucket,
                max_seats: e.maxSeats,
                enrolled_count: e.enrolled_count || 0,
                available_from: e.availableFrom,
                available_until: e.availableUntil,
                is_active: e.is_active,
                is_full: e.is_full,
              }))
            : []
        );
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchElectives();
  }, []);

  // ---------------- GROUP BY BUCKET + CATEGORY ----------------
  const grouped = electives.reduce((acc, e) => {
    if (!acc[e.bucket_name]) acc[e.bucket_name] = {};
    if (!acc[e.bucket_name][e.category]) acc[e.bucket_name][e.category] = [];
    acc[e.bucket_name][e.category].push(e);
    return acc;
  }, {} as Record<string, Record<string, Elective[]>>);

  const toggleElective = (bucket: string, id: string) => {
    setSelections((prev) => {
      const current = prev[bucket] || [];
      return {
        ...prev,
        [bucket]: current.includes(id)
          ? current.filter((x) => x !== id)
          : [...current, id],
      };
    });
  };

  const totalSelected = Object.values(selections).flat().length;

  if (loading) {
    return <div className="text-center py-10 text-muted-foreground">Loading electives…</div>;
  }

  const isElectiveExpired = (e: Elective) => {
  const now = new Date();

  if (e.available_from && new Date(e.available_from) > now) return true;
  if (e.available_until && new Date(e.available_until) < now) return true;

  return false;
};


  return (
    <div className="space-y-8">
      {/* ATTEMPT INFO */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="pt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-primary" />
            <div>
              <p className="font-semibold">Elective Submission Attempts</p>
              <p className="text-sm text-muted-foreground">
                {attemptsRemaining} of 5 attempts remaining
              </p>
            </div>
          </div>
          <Badge variant="secondary">Attempts Used: {attemptsUsed}</Badge>
        </CardContent>
      </Card>

      {/* BUCKETS */}
      {Object.entries(grouped).map(([bucket, categories]) => {
        const selectedInBucket = selections[bucket] || [];

        return (
          <Card key={bucket} className="border shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {selectedInBucket.length > 0 ? (
                  <CheckCircle2 className="text-primary" />
                ) : (
                  <Circle className="text-muted-foreground" />
                )}
                <div>
                  <p className="text-xl font-bold">{bucket}</p>
                  <p className="text-sm text-muted-foreground">
                    {bucket === "B1" ? "Level I (Sem 5–6)" : "Level II (Sem 7–9)"}
                  </p>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {Object.entries(categories).map(([category, list]) => (
                <div key={category} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <h4 className="font-semibold uppercase text-sm tracking-wide">
                      {category}
                    </h4>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {list.map((e) => {
                      const selected = selectedInBucket.includes(e.id);
                      const expired = isElectiveExpired(e);
const disabled = !e.is_active || e.is_full || expired;

                      return (
                        <div
                          key={e.id}
                          className={`p-4 border rounded-lg transition-all ${
                            selected
                              ? "border-primary bg-primary/5"
                              : "hover:border-primary/40"
                          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                          onClick={() => !disabled && toggleElective(bucket, e.id)}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={selected}
                              disabled={disabled}
                              onCheckedChange={() => toggleElective(bucket, e.id)}
                            />

                            <div className="flex-1 space-y-1">
                              <p className="font-semibold text-base">
                                {e.course_name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Course Code: {e.course_code}
                              </p>

                              <div className="flex flex-wrap gap-2 pt-2">
                                {e.max_seats !== null && (
                                  <Badge variant="outline" className="text-xs">
                                    <Users className="h-3 w-3 mr-1" />
                                    {e.enrolled_count}/{e.max_seats} seats
                                  </Badge>
                                )}

                                {e.available_until && (
                                  <Badge variant="outline" className="text-xs">
                                    <Clock className="h-3 w-3 mr-1" />
                                    Until {new Date(e.available_until).toLocaleDateString()}
                                  </Badge>
                                )}
                                {expired && (
  <p className="text-xs text-destructive mt-1">
    Selection closed
  </p>
)}
                              </div>

                              {e.is_full && (
                                <p className="text-xs text-destructive mt-1">
                                  No seats available
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}

      {/* SUBMIT */}
      {totalSelected > 0 && attemptsRemaining > 0 && (
        <Card className="border-primary bg-primary/5">
          <CardContent className="pt-6">
            <Button
              className="w-full h-12 text-lg"
              disabled={submitting}
              onClick={() => {
  const payload = Object.entries(selections).flatMap(
    ([bucketName, electiveIds]: any, index) =>
      electiveIds.map((id: string) => ({
        electiveId: id,
        bucket_name: bucketName,
        attempt_number: attemptsUsed + 1,
      }))
  );

  onEnroll(payload);
}}
            >
              Submit {totalSelected} Elective(s)
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};