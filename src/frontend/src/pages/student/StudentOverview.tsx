import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";
import type { Subject, UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useAttendanceSummary,
  useEnrollmentsByStudent,
} from "../../hooks/useQueries";

interface StudentOverviewProps {
  profile: UserProfile;
}

function SubjectAttendanceCard({
  subject,
  studentId,
}: {
  subject: Subject;
  studentId: string;
}) {
  const summaryQuery = useAttendanceSummary(studentId, subject.id);
  const summary = summaryQuery.data;
  const pct = summary ? Math.round(summary.percentage) : 0;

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

  const getStatusLabel = (p: number) => {
    if (p >= 75)
      return { text: "Good standing", cls: "text-success bg-success/10" };
    if (p >= 50)
      return { text: "Needs improvement", cls: "text-warning bg-warning/10" };
    return { text: "At risk", cls: "text-destructive bg-destructive/10" };
  };

  const status = getStatusLabel(pct);

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold font-display text-foreground text-sm">
              {subject.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subject.code} · {subject.department}
            </p>
          </div>
          {summaryQuery.isLoading ? (
            <Skeleton className="w-12 h-7" />
          ) : (
            <span
              className={cn(
                "text-2xl font-bold font-display flex-shrink-0",
                getColorClass(pct),
              )}
            >
              {pct}%
            </span>
          )}
        </div>

        {summaryQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-1.5 w-full rounded-full" />
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ) : (
          <>
            <Progress
              value={pct}
              className={cn("h-2 mb-2", getProgressClass(pct))}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {summary
                  ? `${Number(summary.attended)} / ${Number(summary.totalClasses)} classes`
                  : "No records"}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                  status.cls,
                )}
              >
                {status.text}
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function StudentOverview({ profile }: StudentOverviewProps) {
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

  const isLoading =
    usersQuery.isLoading ||
    enrollmentsQuery.isLoading ||
    subjectsQuery.isLoading;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {["k1", "k2", "k3", "k4"].map((k) => (
          <Card key={k} className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="flex justify-between">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="w-12 h-7" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
              <div className="flex justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!myUser) {
    return (
      <Card className="shadow-card">
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">
            Your student account hasn't been registered yet. Please contact your
            administrator with your email:{" "}
            <span className="font-mono text-foreground">{profile.email}</span>
          </p>
        </CardContent>
      </Card>
    );
  }

  if (mySubjects.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No subjects enrolled"
        description="You haven't been enrolled in any subjects yet. Contact your administrator."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Enrolled in {mySubjects.length} subject
          {mySubjects.length !== 1 ? "s" : ""}
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mySubjects.map((subject) => (
          <SubjectAttendanceCard
            key={subject.id}
            subject={subject}
            studentId={myUser.id}
          />
        ))}
      </div>
    </div>
  );
}
