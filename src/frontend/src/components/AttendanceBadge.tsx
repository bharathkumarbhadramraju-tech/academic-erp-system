import { cn } from "@/lib/utils";
import { AttendanceStatus } from "../backend.d";

interface AttendanceBadgeProps {
  status: AttendanceStatus | string;
  size?: "sm" | "md";
}

const statusConfig: Record<string, { label: string; className: string }> = {
  [AttendanceStatus.present]: {
    label: "Present",
    className: "bg-success/10 text-success border border-success/20",
  },
  [AttendanceStatus.late]: {
    label: "Late",
    className: "bg-warning/10 text-warning border border-warning/20",
  },
  [AttendanceStatus.absent]: {
    label: "Absent",
    className:
      "bg-destructive/10 text-destructive border border-destructive/20",
  },
};

export default function AttendanceBadge({
  status,
  size = "md",
}: AttendanceBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: "bg-muted text-muted-foreground border border-border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}
