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
import { BookOpen, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Role } from "../../backend.d";
import type { Subject } from "../../backend.d";
import EmptyState from "../../components/EmptyState";
import {
  useAllSubjects,
  useAllUsers,
  useCreateSubject,
  useDeleteSubject,
  useUpdateSubject,
} from "../../hooks/useQueries";

const DEPARTMENTS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Engineering",
  "Business Administration",
  "Economics",
  "English Literature",
  "History",
];

const emptyForm = () => ({
  name: "",
  code: "",
  department: "",
  facultyId: "",
});

export default function AdminSubjects() {
  const subjectsQuery = useAllSubjects();
  const usersQuery = useAllUsers();
  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const deleteSubject = useDeleteSubject();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState<Subject | null>(null);
  const [form, setForm] = useState(emptyForm());

  const subjects = subjectsQuery.data || [];
  const users = usersQuery.data || [];
  const facultyList = users.filter((u) => u.role === Role.faculty);

  const filtered = subjects.filter(
    (s) =>
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase()),
  );

  function getFacultyName(id: string) {
    return users.find((u) => u.id === id)?.name || "Unassigned";
  }

  function openCreate() {
    setEditSubject(null);
    setForm(emptyForm());
    setDialogOpen(true);
  }

  function openEdit(subject: Subject) {
    setEditSubject(subject);
    setForm({
      name: subject.name,
      code: subject.code,
      department: subject.department,
      facultyId: subject.facultyId,
    });
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim()) return toast.error("Subject name is required");
    if (!form.code.trim()) return toast.error("Subject code is required");
    if (!form.department) return toast.error("Department is required");

    try {
      if (editSubject) {
        await updateSubject.mutateAsync({
          ...editSubject,
          ...form,
        });
        toast.success("Subject updated");
      } else {
        await createSubject.mutateAsync({
          id: crypto.randomUUID(),
          createdAt: BigInt(Date.now()) * BigInt(1_000_000),
          ...form,
        });
        toast.success("Subject created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save subject");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteSubject.mutateAsync(deleteId);
      toast.success("Subject deleted");
    } catch {
      toast.error("Failed to delete subject");
    }
    setDeleteId(null);
  }

  const isPending = createSubject.isPending || updateSubject.isPending;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={openCreate} className="gap-2 ml-auto">
          <Plus className="w-4 h-4" />
          Add Subject
        </Button>
      </div>

      {/* Table */}
      <Card className="shadow-card">
        <CardContent className="p-0">
          {subjectsQuery.isLoading ? (
            <div className="p-6 space-y-3">
              {["k1", "k2", "k3", "k4", "k5"].map((k) => (
                <div key={k} className="flex gap-4">
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-5 w-32" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects found"
              description={
                search
                  ? "Try adjusting your search"
                  : "Create your first subject to get started"
              }
              actionLabel={!search ? "Add Subject" : undefined}
              onAction={!search ? openCreate : undefined}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Faculty</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((subject) => (
                    <TableRow key={subject.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-foreground">
                        {subject.name}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs bg-muted px-2 py-1 rounded text-muted-foreground">
                          {subject.code}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {subject.department}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getFacultyName(subject.facultyId)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => openEdit(subject)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setDeleteId(subject.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editSubject ? "Edit Subject" : "Add New Subject"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-name">Subject Name</Label>
              <Input
                id="s-name"
                placeholder="e.g. Data Structures and Algorithms"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-code">Subject Code</Label>
              <Input
                id="s-code"
                placeholder="e.g. CS301"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Select
                value={form.department}
                onValueChange={(v) => setForm((p) => ({ ...p, department: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assign Faculty</Label>
              <Select
                value={form.facultyId}
                onValueChange={(v) => setForm((p) => ({ ...p, facultyId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select faculty (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {facultyList.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.name} — {f.department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {facultyList.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No faculty users yet. Create faculty users first.
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editSubject ? "Saving..." : "Creating..."}
                </>
              ) : editSubject ? (
                "Save Changes"
              ) : (
                "Create Subject"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this subject and all associated
              enrollment and attendance records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteSubject.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
