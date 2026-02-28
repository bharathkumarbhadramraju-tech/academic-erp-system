import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { Role } from "./backend.d";
import LoadingScreen from "./components/LoadingScreen";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";
import LoginPage from "./pages/LoginPage";
import SetupPage from "./pages/SetupPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

export default function App() {
  const { identity, isInitializing, login } = useInternetIdentity();
  const profileQuery = useCallerProfile();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!isInitializing) {
      setHydrated(true);
    }
  }, [isInitializing]);

  if (!hydrated || isInitializing) {
    return <LoadingScreen message="Initializing..." />;
  }

  if (!identity) {
    return <LoginPage onLogin={login} />;
  }

  if (profileQuery.isLoading) {
    return <LoadingScreen message="Loading your profile..." />;
  }

  const profile = profileQuery.data;

  if (!profile) {
    return <SetupPage />;
  }

  if (profile.role === Role.admin) {
    return <AdminDashboard profile={profile} />;
  }

  if (profile.role === Role.faculty) {
    return <FacultyDashboard profile={profile} />;
  }

  if (profile.role === Role.student) {
    return <StudentDashboard profile={profile} />;
  }

  return <SetupPage />;
}

export function AppWithToaster() {
  return (
    <>
      <App />
      <Toaster richColors position="top-right" />
    </>
  );
}
