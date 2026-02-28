import {
  BarChart3,
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  UserCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../../backend.d";
import AppSidebar from "../../components/AppSidebar";
import TopHeader from "../../components/TopHeader";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import AdminAttendance from "./AdminAttendance";
import AdminEnrollments from "./AdminEnrollments";
import AdminMarks from "./AdminMarks";
import AdminOverview from "./AdminOverview";
import AdminSubjects from "./AdminSubjects";
import AdminUsers from "./AdminUsers";

interface AdminDashboardProps {
  profile: UserProfile;
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "enrollments", label: "Enrollments", icon: UserCheck },
  // Attendance group
  {
    id: "attendance",
    label: "Attendance",
    icon: ClipboardList,
    group: "Attendance",
  },
  // Marks group
  { id: "marks", label: "Marks", icon: GraduationCap, group: "Marks" },
];

const SECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: "Dashboard Overview",
    subtitle: "System-wide statistics and activity",
  },
  users: {
    title: "User Management",
    subtitle: "Manage students, faculty, and administrators",
  },
  subjects: {
    title: "Subject Management",
    subtitle: "Create and organize academic subjects",
  },
  enrollments: {
    title: "Enrollment Management",
    subtitle: "Enroll students into subjects",
  },
  attendance: {
    title: "Attendance Records",
    subtitle: "View all attendance data across subjects",
  },
  marks: {
    title: "Marks Records",
    subtitle: "View and manage all student marks",
  },
};

export default function AdminDashboard({ profile }: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { clear } = useInternetIdentity();

  const section = SECTION_TITLES[activeSection];

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      <div className="hidden md:block flex-shrink-0">
        <AppSidebar
          profile={profile}
          navItems={NAV_ITEMS}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onLogout={clear}
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: overlay backdrop
        <div
          role="presentation"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: sidebar panel */}
          <div
            role="presentation"
            className="absolute left-0 top-0 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <AppSidebar
              profile={profile}
              navItems={NAV_ITEMS}
              activeSection={activeSection}
              onSectionChange={(id) => {
                setActiveSection(id);
                setMobileOpen(false);
              }}
              onLogout={clear}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          profile={profile}
          title={section.title}
          subtitle={section.subtitle}
          showMenuButton
          onMenuToggle={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-auto">
          <div className="p-6 animate-fade-in">
            {activeSection === "overview" && <AdminOverview />}
            {activeSection === "users" && <AdminUsers />}
            {activeSection === "subjects" && <AdminSubjects />}
            {activeSection === "enrollments" && <AdminEnrollments />}
            {activeSection === "attendance" && <AdminAttendance />}
            {activeSection === "marks" && <AdminMarks />}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border px-6 py-3">
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
