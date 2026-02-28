import { Button } from "@/components/ui/button";
import { BarChart3, BookOpen, CheckSquare, LogIn, Users } from "lucide-react";
import { motion } from "motion/react";

interface LoginPageProps {
  onLogin: () => void;
}

const features = [
  {
    icon: Users,
    title: "Role-Based Access",
    desc: "Admin, Faculty & Student portals",
  },
  {
    icon: CheckSquare,
    title: "Attendance Tracking",
    desc: "Mark and monitor class attendance",
  },
  {
    icon: BookOpen,
    title: "Subject Management",
    desc: "Organize courses and enrollments",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    desc: "Subject-wise attendance summaries",
  },
];

export default function LoginPage({ onLogin }: LoginPageProps) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 bg-sidebar relative flex-col overflow-hidden">
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, oklch(0.55 0.15 196) 0%, transparent 50%), 
                              radial-gradient(circle at 75% 75%, oklch(0.54 0.14 155) 0%, transparent 50%)`,
          }}
        />
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.85 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(0.85 0 0) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 flex flex-col h-full p-12">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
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
            <span className="font-display text-lg font-bold text-sidebar-foreground">
              AcademERP
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="text-4xl font-bold font-display text-sidebar-foreground leading-tight mb-4">
                Academic Management
                <br />
                <span className="text-sidebar-primary">Made Simple.</span>
              </h2>
              <p className="text-sidebar-foreground/60 text-base mb-10 max-w-sm">
                Streamline attendance, manage courses, and generate insightful
                reports — all in one unified platform.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-sidebar-accent/60 border border-sidebar-border"
                  >
                    <Icon className="w-5 h-5 text-sidebar-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-sidebar-foreground">
                        {f.title}
                      </p>
                      <p className="text-xs text-sidebar-foreground/50 mt-0.5">
                        {f.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-sidebar-foreground/30">
            © {new Date().getFullYear()} AcademERP. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-sidebar-foreground/60 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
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
            <span className="font-display text-lg font-bold text-foreground">
              AcademERP
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold font-display text-foreground mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in to access your academic portal.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
              <p className="text-sm text-foreground font-medium mb-1">
                Secure Authentication
              </p>
              <p className="text-xs text-muted-foreground">
                AcademERP uses Internet Identity for secure, privacy-preserving
                login. No passwords required.
              </p>
            </div>

            <Button
              onClick={onLogin}
              className="w-full gap-2 h-11 text-sm font-semibold"
              size="lg"
            >
              <LogIn className="w-4 h-4" />
              Sign In with Internet Identity
            </Button>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            New user? You'll be guided through profile setup after signing in.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
