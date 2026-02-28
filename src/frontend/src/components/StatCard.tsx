import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  color?: "primary" | "success" | "warning" | "destructive";
}

const colorMap = {
  primary: {
    bg: "bg-primary/10",
    icon: "text-primary",
  },
  success: {
    bg: "bg-success/10",
    icon: "text-success",
  },
  warning: {
    bg: "bg-warning/10",
    icon: "text-warning",
  },
  destructive: {
    bg: "bg-destructive/10",
    icon: "text-destructive",
  },
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  color = "primary",
}: StatCardProps) {
  const colors = colorMap[color];

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground font-medium truncate">
              {title}
            </p>
            <p className="mt-1 text-2xl font-bold font-display text-foreground">
              {value}
            </p>
            {description && (
              <p className="mt-1 text-xs text-muted-foreground truncate">
                {description}
              </p>
            )}
          </div>
          <div
            className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
              colors.bg,
            )}
          >
            <Icon className={cn("w-5 h-5", colors.icon)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
