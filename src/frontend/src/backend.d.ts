import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface User {
    id: string;
    name: string;
    createdAt: Time;
    role: Role;
    email: string;
    department: string;
}
export interface Enrollment {
    id: string;
    studentId: string;
    subjectId: string;
    enrolledAt: Time;
}
export interface AttendanceRecord {
    id: string;
    status: AttendanceStatus;
    studentId: string;
    date: string;
    createdAt: Time;
    subjectId: string;
    markedByFacultyId: string;
}
export interface Subject {
    id: string;
    facultyId: string;
    code: string;
    name: string;
    createdAt: Time;
    department: string;
}
export interface UserProfile {
    name: string;
    role: Role;
    email: string;
    department: string;
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum Role {
    admin = "admin",
    faculty = "faculty",
    student = "student"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSubject(subject: Subject): Promise<void>;
    createUser(user: User): Promise<void>;
    deleteSubject(subjectId: string): Promise<void>;
    deleteUser(userId: string): Promise<void>;
    dropEnrollment(enrollmentId: string): Promise<void>;
    enrollStudent(enrollment: Enrollment): Promise<void>;
    getAllSubjects(): Promise<Array<Subject>>;
    getAllUsers(): Promise<Array<User>>;
    getAttendanceRecordsByDate(date: string): Promise<Array<AttendanceRecord>>;
    getAttendanceRecordsByStudent(studentId: string): Promise<Array<AttendanceRecord>>;
    getAttendanceRecordsBySubject(subjectId: string): Promise<Array<AttendanceRecord>>;
    getAttendanceSummary(studentId: string, subjectId: string): Promise<{
        totalClasses: bigint;
        attended: bigint;
        percentage: number;
    }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEnrolledStudentsForSubject(subjectId: string): Promise<Array<User>>;
    getEnrollment(enrollmentId: string): Promise<Enrollment>;
    getEnrollmentsByStudent(studentId: string): Promise<Array<Enrollment>>;
    getEnrollmentsBySubject(subjectId: string): Promise<Array<Enrollment>>;
    getSubject(subjectId: string): Promise<Subject>;
    getSubjectsByFaculty(facultyId: string): Promise<Array<Subject>>;
    getUser(userId: string): Promise<User>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(record: AttendanceRecord): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateSubject(subject: Subject): Promise<void>;
    updateUser(user: User): Promise<void>;
}
