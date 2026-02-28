import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { Role } from "../backend.d";
import type { UserProfile } from "../backend.d";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  group?: string;
}

interface AppSidebarProps {
  profile: UserProfile;
  navItems: NavItem[];
  activeSection: string;
  onSectionChange: (id: string) => void;
  onLogout: () => void;
}

const roleColors: Record<Role, string> = {
  [Role.admin]: "bg-primary/20 text-primary border-primary/30",
  [Role.faculty]: "bg-warning/20 text-warning border-warning/30",
  [Role.student]: "bg-success/20 text-success border-success/30",
};

const roleLabels: Record<Role, string> = {
  [Role.admin]: "Admin",
  [Role.faculty]: "Faculty",
  [Role.student]: "Student",
};

export default function AppSidebar({
  profile,
  navItems,
  activeSection,
  onSectionChange,
  onLogout,
}: AppSidebarProps) {
  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Build grouped navigation
  const groups: Array<{ label: string | null; items: NavItem[] }> = [];
  for (const item of navItems) {
    const groupLabel = item.group ?? null;
    const existing = groups.find((g) => g.label === groupLabel);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ label: groupLabel, items: [item] });
    }
  }

  return (
    <aside className="w-64 min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-sidebar-primary flex items-center justify-center flex-shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 text-sidebar-primary-foreground"
              stroke="currentColor"
              strokeWidth={2}
              aria-label="AcademERP logo"
              role="img"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <p className="font-display text-sm font-bold text-sidebar-foreground leading-none">
              AcademERP
            </p>
            <p className="text-[10px] text-sidebar-foreground/50 mt-0.5">
              Academic Management
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {groups.map((group, gi) => (
          <div
            key={group.label ?? `ungrouped-${gi}`}
            className={gi > 0 ? "mt-4" : ""}
          >
            {group.label && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/35 select-none">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSectionChange(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 flex-shrink-0",
                        isActive
                          ? "text-sidebar-primary"
                          : "text-sidebar-foreground/50",
                      )}
                    />
                    {item.label}
                    {isActive && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sidebar-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2 rounded-md">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/30 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-sidebar-primary-foreground">
              {initials}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {profile.name}
            </p>
            <span
              className={cn(
                "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border",
                roleColors[profile.role as Role],
              )}
            >
              {roleLabels[profile.role as Role] || profile.role}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-2 w-full text-left px-3 py-2 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent/30 rounded-md transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
