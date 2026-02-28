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
import { BarChart2 } from "lucide-react";
import { useState } from "react";
import type { User, UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllUsers,
  useAttendanceSummary,
  useEnrolledStudentsForSubject,
  useSubjectsByFaculty,
} from "../../hooks/useQueries";

interface FacultyReportsProps {
  profile: UserProfile;
}

// Row component to load summary per student
function StudentReportRow({
  student,
  subjectId,
}: { student: User; subjectId: string }) {
  const summaryQuery = useAttendanceSummary(student.id, subjectId);
  const summary = summaryQuery.data;
  const pct = summary ? Math.round(summary.percentage) : null;

  const getColor = (p: number) => {
    if (p >= 75) return "text-success";
    if (p >= 50) return "text-warning";
    return "text-destructive";
  };

  const getProgressColor = (p: number) => {
    if (p >= 75) return "[&>div]:bg-success";
    if (p >= 50) return "[&>div]:bg-warning";
    return "[&>div]:bg-destructive";
  };

  return (
    <TableRow className="hover:bg-muted/30">
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <span className="text-[10px] font-medium text-muted-foreground">
              {student.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </span>
          </div>
          <span className="font-medium text-foreground text-sm">
            {student.name}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {summaryQuery.isLoading ? (
          <Skeleton className="h-4 w-10" />
        ) : summary ? (
          Number(summary.totalClasses).toString()
        ) : (
          "0"
        )}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {summaryQuery.isLoading ? (
          <Skeleton className="h-4 w-10" />
        ) : summary ? (
          Number(summary.attended).toString()
        ) : (
          "0"
        )}
      </TableCell>
      <TableCell>
        {summaryQuery.isLoading ? (
          <Skeleton className="h-4 w-16" />
        ) : pct !== null ? (
          <div className="flex items-center gap-3">
            <span className={cn("text-sm font-bold w-10", getColor(pct))}>
              {pct}%
            </span>
            <Progress
              value={pct}
              className={cn("h-1.5 flex-1", getProgressColor(pct))}
            />
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )}
      </TableCell>
    </TableRow>
  );
}

export default function FacultyReports({ profile }: FacultyReportsProps) {
  const usersQuery = useAllUsers();
  const users = usersQuery.data || [];
  const myUser = users.find((u) => u.email === profile.email);

  const subjectsQuery = useSubjectsByFaculty(myUser?.id || "");
  const subjects = subjectsQuery.data || [];

  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const studentsQuery = useEnrolledStudentsForSubject(selectedSubjectId);
  const students = studentsQuery.data || [];

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Subject Selector */}
      <Card className="shadow-card">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="space-y-1.5 flex-1 max-w-xs">
              <Label>Select Subject</Label>
              <Select
                value={selectedSubjectId}
                onValueChange={setSelectedSubjectId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a subject..." />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedSubjectId && (
              <p className="text-sm text-muted-foreground">
                {students.length} enrolled student
                {students.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Report Table */}
      {!selectedSubjectId ? (
        <EmptyState
          icon={BarChart2}
          title="Select a subject"
          description="Choose a subject to view the attendance report"
        />
      ) : studentsQuery.isLoading ? (
        <Card className="shadow-card">
          <CardContent className="p-6 space-y-3">
            {["k1", "k2", "k3", "k4", "k5"].map((k) => (
              <div key={k} className="flex gap-4">
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-5 w-32" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : students.length === 0 ? (
        <EmptyState
          icon={BarChart2}
          title="No students enrolled"
          description="Enroll students in this subject to generate reports"
        />
      ) : (
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              Attendance Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Total Classes</TableHead>
                    <TableHead>Attended</TableHead>
                    <TableHead>Percentage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <StudentReportRow
                      key={student.id}
                      student={student}
                      subjectId={selectedSubjectId}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
