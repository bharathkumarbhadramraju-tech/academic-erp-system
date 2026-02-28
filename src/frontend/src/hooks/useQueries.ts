import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AttendanceRecord,
  Enrollment,
  Subject,
  User,
  UserProfile,
} from "../backend.d";
import { AttendanceStatus, Role } from "../backend.d";
import { useActor } from "./useActor";

export { AttendanceStatus, Role };

// ─── User Profile ───────────────────────────────────────────────────────────

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useSaveCallerProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ─── Users ──────────────────────────────────────────────────────────────────

export function useAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<User[]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (user: User) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.createUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (user: User) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.updateUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useDeleteUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.deleteUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
}

// ─── Subjects ───────────────────────────────────────────────────────────────

export function useAllSubjects() {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSubjects();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubjectsByFaculty(facultyId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Subject[]>({
    queryKey: ["subjects", "faculty", facultyId],
    queryFn: async () => {
      if (!actor || !facultyId) return [];
      return actor.getSubjectsByFaculty(facultyId);
    },
    enabled: !!actor && !isFetching && !!facultyId,
  });
}

export function useCreateSubject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (subject: Subject) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.createSubject(subject);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useUpdateSubject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (subject: Subject) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.updateSubject(subject);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

export function useDeleteSubject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (subjectId: string) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.deleteSubject(subjectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}

// ─── Enrollments ─────────────────────────────────────────────────────────────

export function useEnrollmentsByStudent(studentId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Enrollment[]>({
    queryKey: ["enrollments", "student", studentId],
    queryFn: async () => {
      if (!actor || !studentId) return [];
      return actor.getEnrollmentsByStudent(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useEnrollmentsBySubject(subjectId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Enrollment[]>({
    queryKey: ["enrollments", "subject", subjectId],
    queryFn: async () => {
      if (!actor || !subjectId) return [];
      return actor.getEnrollmentsBySubject(subjectId);
    },
    enabled: !!actor && !isFetching && !!subjectId,
  });
}

export function useEnrolledStudentsForSubject(subjectId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<User[]>({
    queryKey: ["enrolledStudents", subjectId],
    queryFn: async () => {
      if (!actor || !subjectId) return [];
      return actor.getEnrolledStudentsForSubject(subjectId);
    },
    enabled: !!actor && !isFetching && !!subjectId,
  });
}

export function useEnrollStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enrollment: Enrollment) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.enrollStudent(enrollment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["enrolledStudents"] });
    },
  });
}

export function useDropEnrollment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enrollmentId: string) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.dropEnrollment(enrollmentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["enrolledStudents"] });
    },
  });
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export function useAttendanceByStudent(studentId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", "student", studentId],
    queryFn: async () => {
      if (!actor || !studentId) return [];
      return actor.getAttendanceRecordsByStudent(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useAttendanceBySubject(subjectId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", "subject", subjectId],
    queryFn: async () => {
      if (!actor || !subjectId) return [];
      return actor.getAttendanceRecordsBySubject(subjectId);
    },
    enabled: !!actor && !isFetching && !!subjectId,
  });
}

export function useAttendanceByDate(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", "date", date],
    queryFn: async () => {
      if (!actor || !date) return [];
      return actor.getAttendanceRecordsByDate(date);
    },
    enabled: !!actor && !isFetching && !!date,
  });
}

export function useAttendanceSummary(studentId: string, subjectId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<{
    totalClasses: bigint;
    attended: bigint;
    percentage: number;
  }>({
    queryKey: ["attendanceSummary", studentId, subjectId],
    queryFn: async () => {
      if (!actor || !studentId || !subjectId) {
        return { totalClasses: BigInt(0), attended: BigInt(0), percentage: 0 };
      }
      return actor.getAttendanceSummary(studentId, subjectId);
    },
    enabled: !!actor && !isFetching && !!studentId && !!subjectId,
  });
}

export function useMarkAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (record: AttendanceRecord) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.markAttendance(record);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      queryClient.invalidateQueries({ queryKey: ["attendanceSummary"] });
    },
  });
}
