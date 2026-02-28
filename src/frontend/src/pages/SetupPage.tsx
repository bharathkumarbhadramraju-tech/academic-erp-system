import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookUser, GraduationCap, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Role } from "../backend.d";
import type { UserProfile } from "../backend.d";
import { useSaveCallerProfile } from "../hooks/useQueries";

const DEPARTMENTS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Engineering",
  "Business Administration",
  "Economics",
  "English Literature",
  "History",
];

const roleOptions = [
  {
    value: Role.admin,
    label: "Administrator",
    description: "Manage users, subjects, and enrollments",
    icon: ShieldCheck,
  },
  {
    value: Role.faculty,
    label: "Faculty",
    description: "Mark attendance and view class reports",
    icon: BookUser,
  },
  {
    value: Role.student,
    label: "Student",
    description: "View your attendance and subject details",
    icon: GraduationCap,
  },
];

export default function SetupPage() {
  const [form, setForm] = useState<UserProfile>({
    name: "",
    email: "",
    role: Role.student,
    department: "",
  });
  const [roleError, setRoleError] = useState("");
  const saveProfile = useSaveCallerProfile();

  function handleRoleSelect(role: Role) {
    setForm((prev) => ({ ...prev, role }));
    setRoleError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Please enter your full name");
    if (!form.email.trim()) return toast.error("Please enter your email");
    if (!form.department) return toast.error("Please select your department");

    try {
      await saveProfile.mutateAsync(form);
      toast.success("Profile saved! Loading your dashboard...");
      setTimeout(() => window.location.reload(), 1000);
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-white"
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
            <span className="font-display text-xl font-bold text-foreground">
              AcademERP
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground mb-2">
            Set Up Your Profile
          </h1>
          <p className="text-sm text-muted-foreground">
            Complete your profile to access the system. You'll see only what's
            relevant for your role.
          </p>
        </div>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Dr. Sarah Johnson"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  autoComplete="name"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@university.edu"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  autoComplete="email"
                />
              </div>

              {/* Department */}
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select
                  value={form.department}
                  onValueChange={(v) =>
                    setForm((prev) => ({ ...prev, department: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your department" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <Label>Your Role</Label>
                <div className="grid grid-cols-1 gap-2">
                  {roleOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = form.role === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleRoleSelect(option.value)}
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-150 text-left ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-border/80 hover:bg-muted/50"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 flex-shrink-0 ${
                            isSelected
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              isSelected ? "text-foreground" : "text-foreground"
                            }`}
                          >
                            {option.label}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {option.description}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {roleError && (
                  <p className="text-xs text-destructive">{roleError}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-11 font-semibold"
                disabled={saveProfile.isPending}
              >
                {saveProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Complete Setup"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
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
      </motion.div>
    </div>
  );
}
