import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { GraduationCap, Search, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import EmptyState from "../../components/EmptyState";
import MarksBadge from "../../components/MarksBadge";
import { useAllSubjects, useAllUsers } from "../../hooks/useQueries";
import {
  EXAM_TYPES,
  EXAM_TYPE_LABELS,
  type ExamType,
  deleteMark,
  getMarks,
} from "../../lib/marksStore";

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

export default function AdminMarks() {
  const usersQuery = useAllUsers();
  const subjectsQuery = useAllSubjects();

  const users = usersQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];

  // Local state to force re-render after delete
  const [_version, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterExam, setFilterExam] = useState<ExamType | "">("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const marks = getMarks();

  const getUserName = useCallback(
    (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown",
    [users],
  );
  const getSubjectName = useCallback(
    (id: string) => {
      const s = subjects.find((s) => s.id === id);
      return s ? `${s.name} (${s.code})` : "Unknown";
    },
    [subjects],
  );

  const filtered = marks.filter((m) => {
    const studentName = getUserName(m.studentId).toLowerCase();
    const subjectName = getSubjectName(m.subjectId).toLowerCase();
    const matchSearch =
      !search ||
      studentName.includes(search.toLowerCase()) ||
      subjectName.includes(search.toLowerCase());
    const matchSubject = !filterSubject || m.subjectId === filterSubject;
    const matchExam = !filterExam || m.examType === filterExam;
    return matchSearch && matchSubject && matchExam;
  });

  function handleDelete() {
    if (!deleteId) return;
    deleteMark(deleteId);
    setDeleteId(null);
    setVersion((v) => v + 1);
    toast.success("Mark record deleted");
  }

  const isLoading = usersQuery.isLoading || subjectsQuery.isLoading;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48 max-w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search student or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterSubject} onValueChange={setFilterSubject}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Subjects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Subjects</SelectItem>
            {subjects.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} ({s.code})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterExam}
          onValueChange={(v) => setFilterExam(v as ExamType | "")}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            {EXAM_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {EXAM_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} record{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <Card className="shadow-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["r1", "r2", "r3", "r4"].map((k) => (
                <div key={k} className="flex gap-4">
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-32" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No marks records found"
              description={
                search || filterSubject || filterExam
                  ? "Try adjusting your filters"
                  : "Faculty members haven't entered any marks yet."
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Remarks</TableHead>
                    <TableHead>Recorded By</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((mark) => {
                    const pct =
                      mark.maxScore > 0
                        ? Math.round((mark.score / mark.maxScore) * 100)
                        : 0;
                    return (
                      <TableRow key={mark.id} className="hover:bg-muted/30">
                        <TableCell className="font-medium text-foreground text-sm">
                          {getUserName(mark.studentId)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-40">
                          <span className="truncate block">
                            {getSubjectName(mark.subjectId)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <MarksBadge examType={mark.examType} />
                        </TableCell>
                        <TableCell className="text-sm text-foreground font-mono">
                          {mark.score}/{mark.maxScore}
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
                        <TableCell className="text-sm text-muted-foreground max-w-36">
                          <span className="truncate block">
                            {mark.remarks || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {getUserName(mark.recordedByFacultyId)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setDeleteId(mark.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Mark Record</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this marks entry. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
