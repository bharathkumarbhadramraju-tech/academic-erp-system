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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { GraduationCap, Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { User, UserProfile } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import MarksBadge from "../../components/MarksBadge";
import {
  useAllUsers,
  useEnrolledStudentsForSubject,
  useSubjectsByFaculty,
} from "../../hooks/useQueries";
import {
  EXAM_TYPES,
  EXAM_TYPE_LABELS,
  type ExamType,
  type Mark,
  addMark,
  deleteMark,
  getMarks,
  updateMark,
} from "../../lib/marksStore";

interface FacultyMarksProps {
  profile: UserProfile;
}

type ScoreEntry = { score: string; remarks: string };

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

// ─── Enter Marks Tab ─────────────────────────────────────────────────────────

function EnterMarksTab({
  facultyId,
}: {
  facultyId: string;
}) {
  const subjectsQuery = useSubjectsByFaculty(facultyId);
  const subjects = subjectsQuery.data ?? [];

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [examType, setExamType] = useState<ExamType>("midterm");
  const [maxScore, setMaxScore] = useState("100");
  const [entries, setEntries] = useState<Record<string, ScoreEntry>>({});
  const [saving, setSaving] = useState(false);

  const studentsQuery = useEnrolledStudentsForSubject(selectedSubjectId);
  const students: User[] = studentsQuery.data ?? [];

  function handleScoreChange(studentId: string, score: string) {
    setEntries((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], score },
    }));
  }
  function handleRemarksChange(studentId: string, remarks: string) {
    setEntries((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  }

  async function handleSave() {
    if (!selectedSubjectId) return toast.error("Select a subject first");
    if (students.length === 0) return toast.error("No students enrolled");
    const max = Number(maxScore);
    if (!max || max <= 0)
      return toast.error("Max score must be a positive number");

    const now = Date.now();
    setSaving(true);
    try {
      for (const student of students) {
        const entry = entries[student.id];
        const rawScore = entry?.score ?? "";
        if (rawScore === "" || rawScore === undefined) continue; // skip blanks
        const score = Number(rawScore);
        if (Number.isNaN(score) || score < 0 || score > max) {
          toast.error(`Invalid score for ${student.name}. Must be 0–${max}`);
          setSaving(false);
          return;
        }
        addMark({
          id: crypto.randomUUID(),
          studentId: student.id,
          subjectId: selectedSubjectId,
          examType,
          score,
          maxScore: max,
          remarks: entry?.remarks ?? "",
          recordedByFacultyId: facultyId,
          createdAt: now,
        });
      }
      toast.success("Marks saved successfully");
      setEntries({});
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Step 1 & 2 & 3 */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            Exam Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                value={selectedSubjectId}
                onValueChange={(v) => {
                  setSelectedSubjectId(v);
                  setEntries({});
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
              <Label>Exam Type</Label>
              <Select
                value={examType}
                onValueChange={(v) => setExamType(v as ExamType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {EXAM_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="max-score">Max Score</Label>
              <Input
                id="max-score"
                type="number"
                min={1}
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
                placeholder="e.g. 100"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 4 — Student Score Table */}
      {!selectedSubjectId ? (
        <EmptyState
          icon={GraduationCap}
          title="Select a subject"
          description="Choose a subject above to see enrolled students"
        />
      ) : studentsQuery.isLoading ? (
        <Card className="shadow-card">
          <CardContent className="p-4 space-y-3">
            {["k1", "k2", "k3"].map((k) => (
              <div key={k} className="flex items-center gap-4 py-2">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 flex-1" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : students.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No students enrolled"
          description="Enroll students in this subject first"
        />
      ) : (
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">
                Enter Marks — {EXAM_TYPE_LABELS[examType]}
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                Max: {maxScore || "—"} pts
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {students.map((student) => (
                <div
                  key={student.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 px-6 py-3"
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
                      <p className="text-xs text-muted-foreground">
                        {student.department}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Input
                      type="number"
                      min={0}
                      max={Number(maxScore) || 100}
                      placeholder="Score"
                      value={entries[student.id]?.score ?? ""}
                      onChange={(e) =>
                        handleScoreChange(student.id, e.target.value)
                      }
                      className="w-24 text-sm"
                    />
                    <span className="text-xs text-muted-foreground shrink-0">
                      / {maxScore || "?"}
                    </span>
                  </div>
                  <Input
                    placeholder="Remarks (optional)"
                    value={entries[student.id]?.remarks ?? ""}
                    onChange={(e) =>
                      handleRemarksChange(student.id, e.target.value)
                    }
                    className="flex-1 text-sm min-w-0"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {students.length > 0 && selectedSubjectId && (
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Marks
            </>
          )}
        </Button>
      )}
    </div>
  );
}

// ─── View Marks Tab ───────────────────────────────────────────────────────────

function ViewMarksTab({ facultyId }: { facultyId: string }) {
  const subjectsQuery = useSubjectsByFaculty(facultyId);
  const subjects = subjectsQuery.data ?? [];

  const usersQuery = useAllUsers();
  const users = usersQuery.data ?? [];

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [_version, setVersion] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editMark, setEditMark] = useState<Mark | null>(null);
  const [editScore, setEditScore] = useState("");
  const [editRemarks, setEditRemarks] = useState("");

  const getUserName = useCallback(
    (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown",
    [users],
  );

  const allMarks = getMarks();
  const filtered = allMarks.filter(
    (m) =>
      m.recordedByFacultyId === facultyId &&
      (!selectedSubjectId || m.subjectId === selectedSubjectId),
  );

  function openEdit(mark: Mark) {
    setEditMark(mark);
    setEditScore(String(mark.score));
    setEditRemarks(mark.remarks);
  }

  function handleEditSave() {
    if (!editMark) return;
    const score = Number(editScore);
    if (Number.isNaN(score) || score < 0 || score > editMark.maxScore) {
      return toast.error(`Score must be 0–${editMark.maxScore}`);
    }
    updateMark({ ...editMark, score, remarks: editRemarks });
    setEditMark(null);
    setVersion((v) => v + 1);
    toast.success("Mark updated");
  }

  function handleDelete() {
    if (!deleteId) return;
    deleteMark(deleteId);
    setDeleteId(null);
    setVersion((v) => v + 1);
    toast.success("Mark deleted");
  }

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="space-y-1.5 flex-1 max-w-xs">
          <Label>Filter by Subject</Label>
          <Select
            value={selectedSubjectId}
            onValueChange={setSelectedSubjectId}
          >
            <SelectTrigger>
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
        </div>
        <span className="text-xs text-muted-foreground self-end pb-1">
          {filtered.length} record{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No marks recorded yet"
              description="Use the Enter Marks tab to add marks for your students."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Remarks</TableHead>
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
                        <TableCell>
                          <MarksBadge examType={mark.examType} />
                        </TableCell>
                        <TableCell className="font-mono text-sm text-foreground">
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
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => openEdit(mark)}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteId(mark.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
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

      {/* Edit Dialog */}
      <Dialog open={!!editMark} onOpenChange={() => setEditMark(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Mark</DialogTitle>
          </DialogHeader>
          {editMark && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-2">
                <MarksBadge examType={editMark.examType} />
                <span className="text-sm text-muted-foreground">
                  Max: {editMark.maxScore} pts
                </span>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-score">Score</Label>
                <Input
                  id="edit-score"
                  type="number"
                  min={0}
                  max={editMark.maxScore}
                  value={editScore}
                  onChange={(e) => setEditScore(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-remarks">Remarks</Label>
                <Textarea
                  id="edit-remarks"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  rows={2}
                  placeholder="Optional remarks..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMark(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Mark</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this mark record.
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

// ─── Main Component ───────────────────────────────────────────────────────────

export default function FacultyMarks({ profile }: FacultyMarksProps) {
  const usersQuery = useAllUsers();
  const users = usersQuery.data ?? [];
  const myUser = users.find((u) => u.email === profile.email);

  if (usersQuery.isLoading) {
    return (
      <div className="space-y-3">
        {["k1", "k2", "k3"].map((k) => (
          <Skeleton key={k} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!myUser) {
    return (
      <Card className="shadow-card">
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">
            Your faculty profile hasn&apos;t been registered yet. Contact an
            admin to create your user account with email:{" "}
            <span className="font-mono text-foreground">{profile.email}</span>
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="enter" className="space-y-5">
      <TabsList className="w-full sm:w-auto">
        <TabsTrigger value="enter" className="flex-1 sm:flex-none">
          Enter Marks
        </TabsTrigger>
        <TabsTrigger value="view" className="flex-1 sm:flex-none">
          View Marks
        </TabsTrigger>
      </TabsList>

      <TabsContent value="enter" className="mt-0">
        <EnterMarksTab facultyId={myUser.id} />
      </TabsContent>

      <TabsContent value="view" className="mt-0">
        <ViewMarksTab facultyId={myUser.id} />
      </TabsContent>
    </Tabs>
  );
}
