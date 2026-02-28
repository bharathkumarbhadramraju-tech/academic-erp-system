import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, User } from "lucide-react";
import type { UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useEnrollmentsByStudent,
} from "../../hooks/useQueries";

interface StudentSubjectsProps {
  profile: UserProfile;
}

export default function StudentSubjects({ profile }: StudentSubjectsProps) {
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
        {["s1", "s2", "s3", "s4"].map((k) => (
          <Card key={k} className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (mySubjects.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No subjects enrolled"
        description="You haven't been enrolled in any subjects yet."
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {mySubjects.length} subject{mySubjects.length !== 1 ? "s" : ""}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mySubjects.map((subject) => {
          const faculty = users.find((u) => u.id === subject.facultyId);
          const enrolledAt = enrollments.find(
            (e) => e.subjectId === subject.id,
          )?.enrolledAt;

          return (
            <Card
              key={subject.id}
              className="shadow-card hover:shadow-card-hover transition-shadow duration-200"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    {subject.code}
                  </Badge>
                </div>
                <h3 className="font-semibold font-display text-foreground mb-1">
                  {subject.name}
                </h3>
                <p className="text-xs text-muted-foreground mb-3">
                  {subject.department}
                </p>
                {faculty && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <User className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{faculty.name}</span>
                  </div>
                )}
                {enrolledAt && (
                  <p className="text-[10px] text-muted-foreground/60 mt-1">
                    Enrolled{" "}
                    {new Date(
                      Number(enrolledAt) / 1_000_000,
                    ).toLocaleDateString()}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
