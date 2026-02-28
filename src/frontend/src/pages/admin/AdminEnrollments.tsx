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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Loader2, Plus, Trash2, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Role } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useDropEnrollment,
  useEnrollStudent,
  useEnrollmentsBySubject,
} from "../../hooks/useQueries";

export default function AdminEnrollments() {
  const usersQuery = useAllUsers();
  const subjectsQuery = useAllSubjects();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dropId, setDropId] = useState<string | null>(null);
  const [newStudentId, setNewStudentId] = useState("");
  const [newSubjectId, setNewSubjectId] = useState("");

  const enrollmentsQuery = useEnrollmentsBySubject(selectedSubjectId);
  const enrollStudent = useEnrollStudent();
  const dropEnrollment = useDropEnrollment();

  const users = usersQuery.data || [];
  const subjects = subjectsQuery.data || [];
  const enrollments = enrollmentsQuery.data || [];

  const students = users.filter((u) => u.role === Role.student);

  function getUserName(id: string) {
    return users.find((u) => u.id === id)?.name || "Unknown";
  }

  function getSubjectName(id: string) {
    const s = subjects.find((s) => s.id === id);
    return s ? `${s.name} (${s.code})` : "Unknown";
  }

  async function handleEnroll() {
    if (!newStudentId) return toast.error("Select a student");
    if (!newSubjectId) return toast.error("Select a subject");

    // Check if already enrolled
    const existing = enrollments.find(
      (e) => e.studentId === newStudentId && e.subjectId === newSubjectId,
    );
    if (existing)
      return toast.error("Student is already enrolled in this subject");

    try {
      await enrollStudent.mutateAsync({
        id: crypto.randomUUID(),
        studentId: newStudentId,
        subjectId: newSubjectId,
        enrolledAt: BigInt(Date.now()) * BigInt(1_000_000),
      });
      toast.success("Student enrolled successfully");
      setDialogOpen(false);
      setNewStudentId("");
      setNewSubjectId("");
    } catch {
      toast.error("Failed to enroll student");
    }
  }

  async function handleDrop() {
    if (!dropId) return;
    try {
      await dropEnrollment.mutateAsync(dropId);
      toast.success("Enrollment dropped");
    } catch {
      toast.error("Failed to drop enrollment");
    }
    setDropId(null);
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex-1 max-w-72">
          <Select
            value={selectedSubjectId}
            onValueChange={setSelectedSubjectId}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filter by subject..." />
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
        <Button
          onClick={() => {
            setNewStudentId("");
            setNewSubjectId(selectedSubjectId);
            setDialogOpen(true);
          }}
          className="gap-2 ml-auto sm:ml-0"
        >
          <Plus className="w-4 h-4" />
          Enroll Student
        </Button>
      </div>

      {/* Stats */}
      {selectedSubjectId && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {getSubjectName(selectedSubjectId)}
          </span>
          <span>—</span>
          <span>
            {enrollments.length} enrolled student
            {enrollments.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Table */}
      <Card className="shadow-card">
        <CardContent className="p-0">
          {enrollmentsQuery.isLoading && selectedSubjectId ? (
            <div className="p-6 space-y-3">
              {["k1", "k2", "k3", "k4"].map((k) => (
                <div key={k} className="flex gap-4">
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
          ) : !selectedSubjectId ? (
            <EmptyState
              icon={UserCheck}
              title="Select a subject"
              description="Choose a subject to view and manage enrollments"
            />
          ) : enrollments.length === 0 ? (
            <EmptyState
              icon={UserCheck}
              title="No students enrolled"
              description="Enroll students into this subject to get started"
              actionLabel="Enroll Student"
              onAction={() => {
                setNewStudentId("");
                setNewSubjectId(selectedSubjectId);
                setDialogOpen(true);
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Enrolled On</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollments.map((enrollment) => (
                    <TableRow key={enrollment.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold text-success">
                              {getUserName(enrollment.studentId)
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </span>
                          </div>
                          <span className="font-medium text-foreground text-sm">
                            {getUserName(enrollment.studentId)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getSubjectName(enrollment.subjectId)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(
                          Number(enrollment.enrolledAt) / 1_000_000,
                        ).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDropId(enrollment.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enroll Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enroll Student</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={newStudentId} onValueChange={setNewStudentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.length === 0 ? (
                    <SelectItem value="" disabled>
                      No students available
                    </SelectItem>
                  ) : (
                    students.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} — {s.department}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select value={newSubjectId} onValueChange={setNewSubjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.length === 0 ? (
                    <SelectItem value="" disabled>
                      No subjects available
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEnroll} disabled={enrollStudent.isPending}>
              {enrollStudent.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enrolling...
                </>
              ) : (
                "Enroll Student"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Drop Confirm */}
      <AlertDialog open={!!dropId} onOpenChange={() => setDropId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Drop Enrollment</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the student from the subject. Existing attendance
              records will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDrop}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {dropEnrollment.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Dropping...
                </>
              ) : (
                "Drop Enrollment"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
