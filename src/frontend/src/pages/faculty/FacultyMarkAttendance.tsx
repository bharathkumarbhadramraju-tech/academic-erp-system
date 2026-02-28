import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AttendanceStatus } from "../../backend.d";
import type { User, UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllUsers,
  useEnrolledStudentsForSubject,
  useMarkAttendance,
  useSubjectsByFaculty,
} from "../../hooks/useQueries";

interface FacultyMarkAttendanceProps {
  profile: UserProfile;
}

type AttendanceMap = Record<string, AttendanceStatus>;

export default function FacultyMarkAttendance({
  profile,
}: FacultyMarkAttendanceProps) {
  const usersQuery = useAllUsers();
  const users = usersQuery.data || [];
  const myUser = users.find((u) => u.email === profile.email);

  const subjectsQuery = useSubjectsByFaculty(myUser?.id || "");
  const subjects = subjectsQuery.data || [];

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [attendance, setAttendance] = useState<AttendanceMap>({});
  const [submitted, setSubmitted] = useState(false);

  const studentsQuery = useEnrolledStudentsForSubject(selectedSubjectId);
  const students: User[] = studentsQuery.data || [];
  const markAttendance = useMarkAttendance();

  function handleStatusChange(studentId: string, status: AttendanceStatus) {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  }

  function initAttendance(studentList: User[]) {
    const map: AttendanceMap = {};
    for (const s of studentList) {
      if (!attendance[s.id]) map[s.id] = AttendanceStatus.present;
    }
    if (Object.keys(map).length > 0) {
      setAttendance((prev) => ({ ...map, ...prev }));
    }
  }

  // Initialize default statuses when students load
  if (students.length > 0 && Object.keys(attendance).length === 0) {
    initAttendance(students);
  }

  async function handleSubmit() {
    if (!selectedSubjectId) return toast.error("Select a subject");
    if (!selectedDate) return toast.error("Select a date");
    if (!myUser) return toast.error("Faculty profile not found");
    if (students.length === 0) return toast.error("No students enrolled");

    const missingCount = students.filter((s) => !attendance[s.id]).length;
    if (missingCount > 0)
      return toast.error(
        `Mark attendance for all ${missingCount} remaining students`,
      );

    try {
      await Promise.all(
        students.map((student) =>
          markAttendance.mutateAsync({
            id: crypto.randomUUID(),
            studentId: student.id,
            subjectId: selectedSubjectId,
            date: selectedDate,
            status: attendance[student.id] || AttendanceStatus.present,
            markedByFacultyId: myUser.id,
            createdAt: BigInt(Date.now()) * BigInt(1_000_000),
          }),
        ),
      );
      toast.success(`Attendance marked for ${students.length} students`);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch {
      toast.error(
        "Failed to mark attendance. Some records may have been saved.",
      );
    }
  }

  const statusConfig = [
    {
      value: AttendanceStatus.present,
      label: "Present",
      color: "text-success",
    },
    { value: AttendanceStatus.late, label: "Late", color: "text-warning" },
    {
      value: AttendanceStatus.absent,
      label: "Absent",
      color: "text-destructive",
    },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Subject & Date Selection */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            Session Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                value={selectedSubjectId}
                onValueChange={(v) => {
                  setSelectedSubjectId(v);
                  setAttendance({});
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subject..." />
                </SelectTrigger>
                <SelectContent>
                  {subjects.length === 0 ? (
                    <SelectItem value="" disabled>
                      No subjects assigned
                    </SelectItem>
                  ) : (
                    subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="att-date">Date</Label>
              <Input
                id="att-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Student List */}
      {!selectedSubjectId ? (
        <EmptyState
          icon={Users}
          title="Select a subject"
          description="Choose a subject above to see the enrolled students"
        />
      ) : studentsQuery.isLoading ? (
        <Card className="shadow-card">
          <CardContent className="p-4 space-y-3">
            {["k1", "k2", "k3", "k4"].map((k) => (
              <div key={k} className="flex items-center gap-4 py-2">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-8 w-48" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students enrolled"
          description="No students have been enrolled in this subject yet"
        />
      ) : (
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">
                Student Attendance
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                {students.length} student{students.length !== 1 ? "s" : ""}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {students.map((student) => {
                const current =
                  attendance[student.id] || AttendanceStatus.present;
                return (
                  <div
                    key={student.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 px-6 py-3 hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-medium text-muted-foreground">
                          {student.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {student.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {student.department}
                        </p>
                      </div>
                    </div>
                    <RadioGroup
                      value={current}
                      onValueChange={(v) =>
                        handleStatusChange(student.id, v as AttendanceStatus)
                      }
                      className="flex items-center gap-4 flex-shrink-0"
                    >
                      {statusConfig.map((config) => (
                        <div
                          key={config.value}
                          className="flex items-center gap-1.5"
                        >
                          <RadioGroupItem
                            value={config.value}
                            id={`${student.id}-${config.value}`}
                            className={
                              current === config.value ? config.color : ""
                            }
                          />
                          <Label
                            htmlFor={`${student.id}-${config.value}`}
                            className={`text-xs cursor-pointer ${
                              current === config.value
                                ? `${config.color} font-semibold`
                                : "text-muted-foreground"
                            }`}
                          >
                            {config.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit */}
      {students.length > 0 && selectedSubjectId && (
        <div className="flex items-center gap-4">
          <Button
            onClick={handleSubmit}
            disabled={markAttendance.isPending}
            className="gap-2"
          >
            {markAttendance.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
              </>
            ) : submitted ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Submitted!
              </>
            ) : (
              "Submit Attendance"
            )}
          </Button>
          {submitted && (
            <p className="text-sm text-success font-medium">
              Attendance saved successfully!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
