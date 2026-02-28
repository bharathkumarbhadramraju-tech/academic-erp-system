import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ClipboardList } from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../../backend.d";
import AttendanceBadge from "../../components/AttendanceBadge";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useAttendanceByStudent,
  useAttendanceSummary,
  useEnrollmentsByStudent,
} from "../../hooks/useQueries";

interface StudentAttendanceDetailsProps {
  profile: UserProfile;
}

export default function StudentAttendanceDetails({
  profile,
}: StudentAttendanceDetailsProps) {
  const usersQuery = useAllUsers();
  const users = usersQuery.data || [];
  const myUser = users.find((u) => u.email === profile.email);

  const enrollmentsQuery = useEnrollmentsByStudent(myUser?.id || "");
  const enrollments = enrollmentsQuery.data || [];

  const subjectsQuery = useAllSubjects();
  const allSubjects = subjectsQuery.data || [];

  const mySubjects = allSubjects.filter((s) =>
    enrollments.some((e) => e.subjectId === s.id),
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const attendanceQuery = useAttendanceByStudent(myUser?.id || "");
  const allRecords = attendanceQuery.data || [];

  const summaryQuery = useAttendanceSummary(
    myUser?.id || "",
    selectedSubjectId,
  );
  const summary = summaryQuery.data;

  // Filter records to selected subject
  const records = selectedSubjectId
    ? allRecords.filter((r) => r.subjectId === selectedSubjectId)
    : allRecords;

  // Sort by date descending
  const sortedRecords = [...records].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  const isLoading =
    usersQuery.isLoading ||
    enrollmentsQuery.isLoading ||
    subjectsQuery.isLoading;

  const pct = summary ? Math.round(summary.percentage) : null;

  const getColorClass = (p: number) => {
    if (p >= 75) return "text-success";
    if (p >= 50) return "text-warning";
    return "text-destructive";
  };

  const getProgressClass = (p: number) => {
    if (p >= 75) return "[&>div]:bg-success";
    if (p >= 50) return "[&>div]:bg-warning";
    return "[&>div]:bg-destructive";
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Subject Selector */}
      <Card className="shadow-card">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="space-y-1.5 flex-1 max-w-xs">
              <Label>Subject</Label>
              {isLoading ? (
                <Skeleton className="h-10 w-full rounded-md" />
              ) : (
                <Select
                  value={selectedSubjectId}
                  onValueChange={setSelectedSubjectId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Subjects</SelectItem>
                    {mySubjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Summary strip */}
            {selectedSubjectId && summary && (
              <div className="flex-1 flex items-center gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Attendance</p>
                  <p
                    className={cn(
                      "text-xl font-bold font-display",
                      pct !== null ? getColorClass(pct) : "",
                    )}
                  >
                    {pct !== null ? `${pct}%` : "—"}
                  </p>
                </div>
                <div className="flex-1 space-y-1">
                  {pct !== null && (
                    <Progress
                      value={pct}
                      className={cn("h-2", getProgressClass(pct))}
                    />
                  )}
                  <p className="text-xs text-muted-foreground">
                    {Number(summary.attended)} of {Number(summary.totalClasses)}{" "}
                    classes attended
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Records Table */}
      {attendanceQuery.isLoading ? (
        <Card className="shadow-card">
          <CardContent className="p-6 space-y-3">
            {["r1", "r2", "r3", "r4", "r5", "r6"].map((k) => (
              <div key={k} className="flex gap-4">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : sortedRecords.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No attendance records"
          description={
            selectedSubjectId
              ? "No attendance has been recorded for this subject yet"
              : "No attendance records found. Enroll in subjects to track attendance."
          }
        />
      ) : (
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">
                Attendance History
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                {sortedRecords.length} record
                {sortedRecords.length !== 1 ? "s" : ""}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    {!selectedSubjectId && <TableHead>Subject</TableHead>}
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRecords.map((record) => {
                    const subject = allSubjects.find(
                      (s) => s.id === record.subjectId,
                    );
                    return (
                      <TableRow key={record.id} className="hover:bg-muted/30">
                        <TableCell className="text-sm font-medium text-foreground">
                          {new Date(record.date).toLocaleDateString("en-US", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        {!selectedSubjectId && (
                          <TableCell className="text-sm text-muted-foreground">
                            {subject
                              ? `${subject.name} (${subject.code})`
                              : "—"}
                          </TableCell>
                        )}
                        <TableCell>
                          <AttendanceBadge status={record.status} size="sm" />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
