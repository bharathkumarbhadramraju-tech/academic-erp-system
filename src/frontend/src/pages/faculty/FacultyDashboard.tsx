import {
  BarChart2,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
} from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../../backend.d";
import AppSidebar from "../../components/AppSidebar";
import TopHeader from "../../components/TopHeader";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import FacultyMarkAttendance from "./FacultyMarkAttendance";
import FacultyMarks from "./FacultyMarks";
import FacultyReports from "./FacultyReports";
import FacultySubjects from "./FacultySubjects";

interface FacultyDashboardProps {
  profile: UserProfile;
}

const NAV_ITEMS = [
  { id: "subjects", label: "My Subjects", icon: BookOpen },
  // Attendance group
  {
    id: "attendance",
    label: "Mark Attendance",
    icon: ClipboardCheck,
    group: "Attendance",
  },
  {
    id: "reports",
    label: "Attendance Reports",
    icon: BarChart2,
    group: "Attendance",
  },
  // Marks group
  { id: "marks", label: "Marks", icon: GraduationCap, group: "Marks" },
];

const SECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  subjects: { title: "My Subjects", subtitle: "Courses assigned to you" },
  attendance: {
    title: "Mark Attendance",
    subtitle: "Record student attendance for today",
  },
  reports: {
    title: "Attendance Reports",
    subtitle: "View attendance summaries by subject",
  },
  marks: {
    title: "Marks",
    subtitle: "Enter and manage student exam marks",
  },
};

export default function FacultyDashboard({ profile }: FacultyDashboardProps) {
  const [activeSection, setActiveSection] = useState("subjects");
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
            {activeSection === "subjects" && (
              <FacultySubjects profile={profile} />
            )}
            {activeSection === "attendance" && (
              <FacultyMarkAttendance profile={profile} />
            )}
            {activeSection === "reports" && (
              <FacultyReports profile={profile} />
            )}
            {activeSection === "marks" && <FacultyMarks profile={profile} />}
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
