import { cn } from "@/lib/utils";
import { Role } from "../backend.d";
import type { UserProfile } from "../backend.d";

interface TopHeaderProps {
  profile: UserProfile;
  title: string;
  subtitle?: string;
  onMenuToggle?: () => void;
  showMenuButton?: boolean;
}

const roleColors: Record<string, string> = {
  [Role.admin]: "bg-primary/10 text-primary",
  [Role.faculty]: "bg-warning/10 text-warning",
  [Role.student]: "bg-success/10 text-success",
};

const roleLabels: Record<string, string> = {
  [Role.admin]: "Admin",
  [Role.faculty]: "Faculty",
  [Role.student]: "Student",
};

export default function TopHeader({
  profile,
  title,
  subtitle,
  onMenuToggle,
  showMenuButton = false,
}: TopHeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-6 gap-4 flex-shrink-0">
      {showMenuButton && (
        <button
          type="button"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground md:hidden"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-semibold text-foreground font-display truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <span
          className={cn(
            "px-2.5 py-1 rounded-full text-xs font-semibold",
            roleColors[profile.role] || "bg-muted text-muted-foreground",
          )}
        >
          {roleLabels[profile.role] || profile.role}
        </span>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-[11px] font-bold text-primary">
              {profile.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </span>
          </div>
          <span className="text-sm font-medium text-foreground hidden sm:block max-w-32 truncate">
            {profile.name}
          </span>
        </div>
      </div>
    </header>
  );
}
