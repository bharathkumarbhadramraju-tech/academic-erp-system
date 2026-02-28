import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ClipboardList } from "lucide-react";
import { useState } from "react";
import AttendanceBadge from "../../components/AttendanceBadge";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useAttendanceByDate,
  useAttendanceBySubject,
} from "../../hooks/useQueries";

type FilterMode = "subject" | "date";

export default function AdminAttendance() {
  const [filterMode, setFilterMode] = useState<FilterMode>("subject");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const subjectsQuery = useAllSubjects();
  const usersQuery = useAllUsers();
  const bySubjectQuery = useAttendanceBySubject(
    filterMode === "subject" ? selectedSubjectId : "",
  );
  const byDateQuery = useAttendanceByDate(
    filterMode === "date" ? selectedDate : "",
  );

  const subjects = subjectsQuery.data || [];
  const users = usersQuery.data || [];

  const records =
    filterMode === "subject"
      ? bySubjectQuery.data || []
      : byDateQuery.data || [];

  const isLoading =
    filterMode === "subject" ? bySubjectQuery.isLoading : byDateQuery.isLoading;

  function getUserName(id: string) {
    return users.find((u) => u.id === id)?.name || "Unknown";
  }

  function getSubjectName(id: string) {
    const s = subjects.find((s) => s.id === id);
    return s ? `${s.name} (${s.code})` : "Unknown";
  }

  // Group by date for subject view
  const groupedByDate: Record<string, typeof records> = {};
  if (filterMode === "subject") {
    for (const r of records) {
      if (!groupedByDate[r.date]) groupedByDate[r.date] = [];
      groupedByDate[r.date].push(r);
    }
  }

  const hasFilter =
    filterMode === "subject" ? !!selectedSubjectId : !!selectedDate;

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            Filter Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="space-y-1.5">
              <Label>Filter By</Label>
              <Select
                value={filterMode}
                onValueChange={(v) => setFilterMode(v as FilterMode)}
              >
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="subject">Subject</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filterMode === "subject" ? (
              <div className="space-y-1.5 flex-1 max-w-xs">
                <Label>Subject</Label>
                <Select
                  value={selectedSubjectId}
                  onValueChange={setSelectedSubjectId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject..." />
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
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="att-date">Date</Label>
                <Input
                  id="att-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-44"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {!hasFilter ? (
        <EmptyState
          icon={ClipboardList}
          title="Select a filter"
          description="Choose a subject or date to view attendance records"
        />
      ) : isLoading ? (
        <Card className="shadow-card">
          <CardContent className="p-6 space-y-3">
            {["r1", "r2", "r3", "r4", "r5"].map((k) => (
              <div key={k} className="flex gap-4">
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : records.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No attendance records"
          description="No attendance has been marked for the selected filter"
        />
      ) : (
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">
                Attendance Records
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                {records.length} record{records.length !== 1 ? "s" : ""}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    {filterMode === "date" && <TableHead>Subject</TableHead>}
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Marked By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-foreground text-sm">
                        {getUserName(record.studentId)}
                      </TableCell>
                      {filterMode === "date" && (
                        <TableCell className="text-sm text-muted-foreground">
                          {getSubjectName(record.subjectId)}
                        </TableCell>
                      )}
                      <TableCell className="text-sm text-muted-foreground">
                        {record.date}
                      </TableCell>
                      <TableCell>
                        <AttendanceBadge status={record.status} size="sm" />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getUserName(record.markedByFacultyId)}
                      </TableCell>
                    </TableRow>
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
