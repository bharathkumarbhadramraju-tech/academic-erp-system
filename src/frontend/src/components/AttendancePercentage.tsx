import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface AttendancePercentageProps {
  percentage: number;
  showProgress?: boolean;
  size?: "sm" | "md" | "lg";
}

function getColorClass(pct: number): string {
  if (pct >= 75) return "text-success";
  if (pct >= 50) return "text-warning";
  return "text-destructive";
}

function getProgressClass(pct: number): string {
  if (pct >= 75) return "[&>div]:bg-success";
  if (pct >= 50) return "[&>div]:bg-warning";
  return "[&>div]:bg-destructive";
}

export default function AttendancePercentage({
  percentage,
  showProgress = false,
  size = "md",
}: AttendancePercentageProps) {
  const pct = Math.round(percentage);

  const sizeClass = {
    sm: "text-sm font-semibold",
    md: "text-lg font-bold",
    lg: "text-2xl font-bold",
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className={cn(sizeClass[size], getColorClass(pct))}>{pct}%</span>
      {showProgress && (
        <Progress value={pct} className={cn("h-1.5", getProgressClass(pct))} />
      )}
    </div>
  );
}
