import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
} from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../../backend.d";
import AppSidebar from "../../components/AppSidebar";
import TopHeader from "../../components/TopHeader";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import StudentAttendanceDetails from "./StudentAttendanceDetails";
import StudentMarks from "./StudentMarks";
import StudentOverview from "./StudentOverview";
import StudentSubjects from "./StudentSubjects";

interface StudentDashboardProps {
  profile: UserProfile;
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "subjects", label: "My Subjects", icon: BookOpen },
  // Attendance group
  {
    id: "attendance",
    label: "Attendance Details",
    icon: ClipboardList,
    group: "Attendance",
  },
  // Marks group
  { id: "marks", label: "My Marks", icon: GraduationCap, group: "Marks" },
];

const SECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: "My Attendance Overview",
    subtitle: "Quick summary of your attendance across all subjects",
  },
  subjects: { title: "My Subjects", subtitle: "Courses you're enrolled in" },
  attendance: {
    title: "Attendance Details",
    subtitle: "Date-by-date attendance history per subject",
  },
  marks: {
    title: "My Marks",
    subtitle: "View your exam and assignment marks",
  },
};

export default function StudentDashboard({ profile }: StudentDashboardProps) {
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { clear } = useInternetIdentity();

  const section = SECTION_TITLES[activeSection];

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden md:block flex-shrink-0">
        <AppSidebar
          profile={profile}
          navItems={NAV_ITEMS}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onLogout={clear}
        />
      </div>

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
            {activeSection === "overview" && (
              <StudentOverview profile={profile} />
            )}
            {activeSection === "subjects" && (
              <StudentSubjects profile={profile} />
            )}
            {activeSection === "attendance" && (
              <StudentAttendanceDetails profile={profile} />
            )}
            {activeSection === "marks" && <StudentMarks profile={profile} />}
          </div>
        </main>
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
