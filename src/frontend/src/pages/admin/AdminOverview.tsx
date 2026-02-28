import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ClipboardList, UserCheck, Users } from "lucide-react";
import { Role } from "../../backend.d";
import StatCard from "../../components/StatCard";
import { useAllSubjects, useAllUsers } from "../../hooks/useQueries";

function SkeletonStatCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {["k1", "k2", "k3", "k4"].map((k) => (
        <Card key={k} className="shadow-card">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-12" />
              </div>
              <Skeleton className="w-10 h-10 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AdminOverview() {
  const usersQuery = useAllUsers();
  const subjectsQuery = useAllSubjects();

  const users = usersQuery.data || [];
  const subjects = subjectsQuery.data || [];

  const students = users.filter((u) => u.role === Role.student);
  const faculty = users.filter((u) => u.role === Role.faculty);

  const isLoading = usersQuery.isLoading || subjectsQuery.isLoading;

  // Get recent users (last 5 created)
  const recentUsers = [...users]
    .sort((a, b) => {
      const ta = Number(a.createdAt);
      const tb = Number(b.createdAt);
      return tb - ta;
    })
    .slice(0, 5);

  // Dept distribution
  const deptMap: Record<string, number> = {};
  for (const u of users) {
    if (u.department) {
      deptMap[u.department] = (deptMap[u.department] || 0) + 1;
    }
  }
  const topDepts = Object.entries(deptMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const roleColors: Record<string, string> = {
    [Role.admin]: "bg-primary/10 text-primary",
    [Role.faculty]: "bg-warning/10 text-warning",
    [Role.student]: "bg-success/10 text-success",
  };

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      {isLoading ? (
        <SkeletonStatCards />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Students"
            value={students.length}
            icon={Users}
            color="success"
            description="Enrolled in the system"
          />
          <StatCard
            title="Faculty Members"
            value={faculty.length}
            icon={UserCheck}
            color="warning"
            description="Teaching across departments"
          />
          <StatCard
            title="Total Subjects"
            value={subjects.length}
            icon={BookOpen}
            color="primary"
            description="Active academic subjects"
          />
          <StatCard
            title="Total Users"
            value={users.length}
            icon={ClipboardList}
            color="primary"
            description="All registered users"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Recently Added Users
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="px-6 pb-4 space-y-3">
                {["k1", "k2", "k3", "k4"].map((k) => (
                  <div key={k} className="flex items-center gap-3">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <div className="space-y-1 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentUsers.length === 0 ? (
              <p className="px-6 pb-6 text-sm text-muted-foreground">
                No users yet.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 px-6 py-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium text-muted-foreground">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user.department}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleColors[user.role] || "bg-muted text-muted-foreground"}`}
                    >
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              Users by Department
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {["k1", "k2", "k3", "k4"].map((k) => (
                  <div key={k} className="space-y-1.5">
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-8" />
                    </div>
                    <Skeleton className="h-2 w-full rounded-full" />
                  </div>
                ))}
              </div>
            ) : topDepts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No department data yet.
              </p>
            ) : (
              <div className="space-y-3">
                {topDepts.map(([dept, count]) => {
                  const pct =
                    users.length > 0
                      ? Math.round((count / users.length) * 100)
                      : 0;
                  return (
                    <div key={dept} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-foreground truncate max-w-[200px]">
                          {dept}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subjects Overview */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            Subjects Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {["k1", "k2", "k3"].map((k) => (
                <Skeleton key={k} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : subjects.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No subjects have been created yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {subjects.slice(0, 6).map((subject) => {
                const assignedFaculty = users.find(
                  (u) => u.id === subject.facultyId,
                );
                return (
                  <div
                    key={subject.id}
                    className="p-3 rounded-lg bg-muted/30 border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {subject.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {subject.code}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] flex-shrink-0"
                      >
                        {subject.department.split(" ")[0]}
                      </Badge>
                    </div>
                    {assignedFaculty && (
                      <p className="text-xs text-muted-foreground mt-1.5 truncate">
                        {assignedFaculty.name}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
