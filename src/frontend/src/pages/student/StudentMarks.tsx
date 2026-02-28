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
import { GraduationCap } from "lucide-react";
import { useCallback, useState } from "react";
import type { Subject, UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import MarksBadge from "../../components/MarksBadge";
import {
  useAllSubjects,
  useAllUsers,
  useEnrollmentsByStudent,
} from "../../hooks/useQueries";
import {
  EXAM_TYPE_LABELS,
  type ExamType,
  getMarks,
} from "../../lib/marksStore";

interface StudentMarksProps {
  profile: UserProfile;
}

function pctColor(p: number) {
  if (p >= 75) return "text-success";
  if (p >= 50) return "text-warning";
  return "text-destructive";
}
function pctProgressColor(p: number) {
  if (p >= 75) return "[&>div]:bg-success";
  if (p >= 50) return "[&>div]:bg-warning";
  return "[&>div]:bg-destructive";
}
function statusLabel(p: number) {
  if (p >= 75) return { text: "Good", cls: "bg-success/10 text-success" };
  if (p >= 50) return { text: "Average", cls: "bg-warning/10 text-warning" };
  return { text: "Below average", cls: "bg-destructive/10 text-destructive" };
}

// Overview card per subject
function SubjectMarksCard({
  subject,
  studentId,
}: {
  subject: Subject;
  studentId: string;
}) {
  const allMarks = getMarks();
  const myMarks = allMarks.filter(
    (m) => m.studentId === studentId && m.subjectId === subject.id,
  );

  const avgPct =
    myMarks.length > 0
      ? Math.round(
          myMarks.reduce(
            (sum, m) =>
              sum + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0),
            0,
          ) / myMarks.length,
        )
      : null;

  const status = avgPct !== null ? statusLabel(avgPct) : null;

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h3 className="font-semibold font-display text-foreground text-sm truncate">
              {subject.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subject.code} · {subject.department}
            </p>
          </div>
          {avgPct !== null ? (
            <span
              className={cn(
                "text-2xl font-bold font-display shrink-0",
                pctColor(avgPct),
              )}
            >
              {avgPct}%
            </span>
          ) : (
            <span className="text-sm text-muted-foreground shrink-0">—</span>
          )}
        </div>

        {avgPct !== null ? (
          <>
            <Progress
              value={avgPct}
              className={cn("h-2 mb-2", pctProgressColor(avgPct))}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {myMarks.length} exam entr{myMarks.length !== 1 ? "ies" : "y"}
              </span>
              {status && (
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                    status.cls,
                  )}
                >
                  {status.text}
                </span>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            No marks recorded yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function StudentMarks({ profile }: StudentMarksProps) {
  const usersQuery = useAllUsers();
  const users = usersQuery.data ?? [];
  const myUser = users.find((u) => u.email === profile.email);

  const enrollmentsQuery = useEnrollmentsByStudent(myUser?.id ?? "");
  const enrollments = enrollmentsQuery.data ?? [];

  const subjectsQuery = useAllSubjects();
  const allSubjects = subjectsQuery.data ?? [];

  const mySubjects = allSubjects.filter((s) =>
    enrollments.some((e) => e.subjectId === s.id),
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const allMarks = getMarks();

  const detailMarks =
    myUser && selectedSubjectId
      ? allMarks.filter(
          (m) => m.studentId === myUser.id && m.subjectId === selectedSubjectId,
        )
      : [];

  const totalPct =
    detailMarks.length > 0
      ? Math.round(
          detailMarks.reduce(
            (sum, m) =>
              sum + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0),
            0,
          ) / detailMarks.length,
        )
      : null;

  const isLoading =
    usersQuery.isLoading ||
    enrollmentsQuery.isLoading ||
    subjectsQuery.isLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {["k1", "k2", "k3"].map((k) => (
            <Card key={k} className="shadow-card">
              <CardContent className="p-5 space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-7 w-12" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!myUser) {
    return (
      <Card className="shadow-card">
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">
            Your student account hasn&apos;t been registered yet. Contact an
            admin with email:{" "}
            <span className="font-mono text-foreground">{profile.email}</span>
          </p>
        </CardContent>
      </Card>
    );
  }

  if (mySubjects.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="No subjects enrolled"
        description="You haven't been enrolled in any subjects yet."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview cards */}
      <div>
        <p className="text-sm text-muted-foreground mb-3">
          Average marks across {mySubjects.length} subject
          {mySubjects.length !== 1 ? "s" : ""}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mySubjects.map((subject) => (
            <SubjectMarksCard
              key={subject.id}
              subject={subject}
              studentId={myUser.id}
            />
          ))}
        </div>
      </div>

      {/* Detail breakdown */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            Detailed Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5 max-w-xs">
            <Label>Select Subject</Label>
            <Select
              value={selectedSubjectId}
              onValueChange={setSelectedSubjectId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a subject..." />
              </SelectTrigger>
              <SelectContent>
                {mySubjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!selectedSubjectId ? (
            <p className="text-sm text-muted-foreground py-4">
              Select a subject to see your mark details.
            </p>
          ) : detailMarks.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No marks recorded"
              description="Your faculty hasn't entered marks for this subject yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Max Score</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detailMarks.map((mark) => {
                    const pct =
                      mark.maxScore > 0
                        ? Math.round((mark.score / mark.maxScore) * 100)
                        : 0;
                    return (
                      <TableRow key={mark.id} className="hover:bg-muted/30">
                        <TableCell>
                          <MarksBadge examType={mark.examType} />
                        </TableCell>
                        <TableCell className="font-mono text-sm text-foreground font-semibold">
                          {mark.score}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {mark.maxScore}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 min-w-24">
                            <span
                              className={cn(
                                "text-sm font-bold w-9 shrink-0",
                                pctColor(pct),
                              )}
                            >
                              {pct}%
                            </span>
                            <Progress
                              value={pct}
                              className={cn(
                                "h-1.5 flex-1",
                                pctProgressColor(pct),
                              )}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {mark.remarks || "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {/* Summary row */}
                  <TableRow className="bg-muted/30 font-semibold">
                    <TableCell className="text-xs font-bold uppercase tracking-wide text-foreground">
                      Average
                    </TableCell>
                    <TableCell />
                    <TableCell />
                    <TableCell>
                      {totalPct !== null ? (
                        <span
                          className={cn(
                            "text-sm font-bold",
                            pctColor(totalPct),
                          )}
                        >
                          {totalPct}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      Across {detailMarks.length} exam
                      {detailMarks.length !== 1 ? "s" : ""}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
