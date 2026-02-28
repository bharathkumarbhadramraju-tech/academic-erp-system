// ─── Marks localStorage Store ────────────────────────────────────────────────

export type ExamType = "midterm" | "final" | "assignment" | "quiz";

export interface Mark {
  id: string;
  studentId: string;
  subjectId: string;
  examType: ExamType;
  score: number;
  maxScore: number;
  remarks: string;
  recordedByFacultyId: string;
  createdAt: number;
}

const STORAGE_KEY = "erp_marks";

export function getMarks(): Mark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Mark[];
  } catch {
    return [];
  }
}

export function saveMarks(marks: Mark[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(marks));
}

export function addMark(mark: Mark): void {
  const marks = getMarks();
  marks.push(mark);
  saveMarks(marks);
}

export function updateMark(updated: Mark): void {
  const marks = getMarks().map((m) => (m.id === updated.id ? updated : m));
  saveMarks(marks);
}

export function deleteMark(id: string): void {
  saveMarks(getMarks().filter((m) => m.id !== id));
}

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  midterm: "Midterm",
  final: "Final",
  assignment: "Assignment",
  quiz: "Quiz",
};

export const EXAM_TYPES: ExamType[] = [
  "midterm",
  "final",
  "assignment",
  "quiz",
];
