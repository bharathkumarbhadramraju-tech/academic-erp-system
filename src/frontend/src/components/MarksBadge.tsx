import { cn } from "@/lib/utils";
import type { ExamType } from "../lib/marksStore";
import { EXAM_TYPE_LABELS } from "../lib/marksStore";

interface MarksBadgeProps {
  examType: ExamType;
}

const examColors: Record<ExamType, string> = {
  midterm: "bg-primary/10 text-primary border border-primary/20",
  final: "bg-destructive/10 text-destructive border border-destructive/20",
  assignment: "bg-success/10 text-success border border-success/20",
  quiz: "bg-warning/10 text-warning border border-warning/20",
};

export default function MarksBadge({ examType }: MarksBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        examColors[examType],
      )}
    >
      {EXAM_TYPE_LABELS[examType]}
    </span>
  );
}
