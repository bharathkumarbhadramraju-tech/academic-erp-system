import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Users } from "lucide-react";
import type { UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllUsers,
  useEnrolledStudentsForSubject,
  useSubjectsByFaculty,
} from "../../hooks/useQueries";

interface FacultySubjectsProps {
  profile: UserProfile;
}

// A single subject card that shows student count
function SubjectCard({
  subjectId,
  subjectName,
  subjectCode,
  department,
}: {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  department: string;
}) {
  const studentsQuery = useEnrolledStudentsForSubject(subjectId);
  const count = studentsQuery.data?.length ?? 0;

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <Badge variant="secondary" className="text-[10px] font-mono">
            {subjectCode}
          </Badge>
        </div>
        <h3 className="font-semibold font-display text-foreground mb-1">
          {subjectName}
        </h3>
        <p className="text-xs text-muted-foreground mb-3">{department}</p>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="w-3.5 h-3.5" />
          {studentsQuery.isLoading ? (
            <Skeleton className="h-4 w-12" />
          ) : (
            <span>
              {count} student{count !== 1 ? "s" : ""} enrolled
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function FacultySubjects({ profile }: FacultySubjectsProps) {
  // Find this faculty's user ID from all users matching this email
  const usersQuery = useAllUsers();
  const users = usersQuery.data || [];
  const myUser = users.find((u) => u.email === profile.email);

  const subjectsQuery = useSubjectsByFaculty(myUser?.id || "");
  const subjects = subjectsQuery.data || [];

  if (usersQuery.isLoading || subjectsQuery.isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {["s1", "s2", "s3"].map((k) => (
          <Card key={k} className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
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
            Your faculty profile hasn't been registered in the system yet.
            Please contact the administrator to create your user account with
            the email:{" "}
            <span className="font-mono text-foreground">{profile.email}</span>
          </p>
        </CardContent>
      </Card>
    );
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No subjects assigned"
        description="The administrator hasn't assigned any subjects to you yet."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {subjects.length} subject{subjects.length !== 1 ? "s" : ""} assigned
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subjectId={subject.id}
            subjectName={subject.name}
            subjectCode={subject.code}
            department={subject.department}
          />
        ))}
      </div>
    </div>
  );
}
