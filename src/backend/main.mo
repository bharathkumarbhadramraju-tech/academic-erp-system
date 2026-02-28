import Map "mo:core/Map";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Types
  public type Role = { #admin; #faculty; #student };
  public type AttendanceStatus = { #present; #absent; #late };

  public type User = {
    id : Text;
    name : Text;
    email : Text;
    role : Role;
    department : Text;
    createdAt : Time.Time;
  };

  public type Subject = {
    id : Text;
    name : Text;
    code : Text;
    department : Text;
    facultyId : Text;
    createdAt : Time.Time;
  };

  public type Enrollment = {
    id : Text;
    studentId : Text;
    subjectId : Text;
    enrolledAt : Time.Time;
  };

  public type AttendanceRecord = {
    id : Text;
    studentId : Text;
    subjectId : Text;
    date : Text; // Format: YYYY-MM-DD
    status : AttendanceStatus;
    markedByFacultyId : Text;
    createdAt : Time.Time;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    role : Role;
    department : Text;
  };

  // Comparison modules for default sorting
  module User {
    public func compare(user1 : User, user2 : User) : Order.Order {
      Text.compare(user1.id, user2.id);
    };
  };

  module Subject {
    public func compare(subject1 : Subject, subject2 : Subject) : Order.Order {
      Text.compare(subject1.id, subject2.id);
    };
  };

  module Enrollment {
    public func compare(enrollment1 : Enrollment, enrollment2 : Enrollment) : Order.Order {
      Text.compare(enrollment1.id, enrollment2.id);
    };
  };

  module AttendanceRecord {
    public func compare(record1 : AttendanceRecord, record2 : AttendanceRecord) : Order.Order {
      Text.compare(record1.id, record2.id);
    };
  };

  // State
  let users = Map.empty<Text, User>();
  let subjects = Map.empty<Text, Subject>();
  let enrollments = Map.empty<Text, Enrollment>();
  let attendanceRecords = Map.empty<Text, AttendanceRecord>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let principalToUserId = Map.empty<Principal, Text>();

  // Prefabricated authorization system from components
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper functions
  func getCurrentTime() : Time.Time {
    Time.now();
  };

  func isValidDate(date : Text) : Bool {
    // Basic validation for YYYY-MM-DD format
    let pattern = ".{4}-.{2}-.{2}";
    date.contains(#text(pattern));
  };

  func calculateAttendancePercentage(attended : Nat, total : Nat) : Float {
    if (total == 0) { return 0.0 };
    (attended.toFloat() / total.toFloat()) * 100.0;
  };

  func getUserIdFromPrincipal(caller : Principal) : ?Text {
    principalToUserId.get(caller);
  };

  func getUserRole(userId : Text) : ?Role {
    switch (users.get(userId)) {
      case (null) { null };
      case (?user) { ?user.role };
    };
  };

  func isFacultyForSubject(facultyId : Text, subjectId : Text) : Bool {
    switch (subjects.get(subjectId)) {
      case (null) { false };
      case (?subject) { subject.facultyId == facultyId };
    };
  };

  func isStudentEnrolledInSubject(studentId : Text, subjectId : Text) : Bool {
    let filtered = enrollments.values().filter(
      func(e) { e.studentId == studentId and e.subjectId == subjectId }
    );
    filtered.toArray().size() > 0;
  };

  // User Profile Operations (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // User Operations
  public shared ({ caller }) func createUser(user : User) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can create users");
    };
    if (users.containsKey(user.id)) { Runtime.trap("User with this ID already exists") };
    users.add(user.id, { user with createdAt = getCurrentTime() });
  };

  public shared ({ caller }) func updateUser(user : User) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can update users");
    };
    switch (users.get(user.id)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?_) {
        users.add(user.id, user);
      };
    };
  };

  public shared ({ caller }) func deleteUser(userId : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can delete users");
    };
    if (not users.containsKey(userId)) { Runtime.trap("User does not exist") };
    users.remove(userId);
  };

  public query ({ caller }) func getUser(userId : Text) : async User {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view user details");
    };
    switch (users.get(userId)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?user) { user };
    };
  };

  public query ({ caller }) func getAllUsers() : async [User] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all users");
    };
    let userIter = users.values();
    userIter.toArray().sort();
  };

  // Subject Operations
  public shared ({ caller }) func createSubject(subject : Subject) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can create subjects");
    };
    if (subjects.containsKey(subject.id)) { Runtime.trap("Subject with this ID already exists") };
    subjects.add(subject.id, { subject with createdAt = getCurrentTime() });
  };

  public shared ({ caller }) func updateSubject(subject : Subject) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can update subjects");
    };
    switch (subjects.get(subject.id)) {
      case (null) { Runtime.trap("Subject does not exist") };
      case (?_) {
        subjects.add(subject.id, subject);
      };
    };
  };

  public shared ({ caller }) func deleteSubject(subjectId : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can delete subjects");
    };
    if (not subjects.containsKey(subjectId)) { Runtime.trap("Subject does not exist") };
    subjects.remove(subjectId);
  };

  public query ({ caller }) func getSubject(subjectId : Text) : async Subject {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view subject details");
    };
    switch (subjects.get(subjectId)) {
      case (null) { Runtime.trap("Subject does not exist") };
      case (?subject) { subject };
    };
  };

  public query ({ caller }) func getAllSubjects() : async [Subject] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all subjects");
    };
    let subjectIter = subjects.values();
    subjectIter.toArray().sort();
  };

  public query ({ caller }) func getSubjectsByFaculty(facultyId : Text) : async [Subject] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view subjects");
    };
    
    // Faculty can only view their own subjects, admin can view any faculty's subjects
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (userId != facultyId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view their own subjects");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view their own subjects");
        };
      };
    };

    let filtered = subjects.values().filter(
      func(subject) { subject.facultyId == facultyId }
    );
    filtered.toArray();
  };

  // Enrollment Operations
  public shared ({ caller }) func enrollStudent(enrollment : Enrollment) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can enroll students");
    };
    if (not users.containsKey(enrollment.studentId)) {
      Runtime.trap("Student does not exist");
    };
    switch (users.get(enrollment.studentId)) {
      case (null) { Runtime.trap("Student does not exist") };
      case (?student) {
        if (student.role != #student) { Runtime.trap("User is not a student") };
      };
    };
    if (not subjects.containsKey(enrollment.subjectId)) {
      Runtime.trap("Subject does not exist");
    };
    enrollments.add(enrollment.id, { enrollment with enrolledAt = getCurrentTime() });
  };

  public shared ({ caller }) func dropEnrollment(enrollmentId : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can drop enrollments");
    };
    if (not enrollments.containsKey(enrollmentId)) {
      Runtime.trap("Enrollment does not exist");
    };
    enrollments.remove(enrollmentId);
  };

  public query ({ caller }) func getEnrollment(enrollmentId : Text) : async Enrollment {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view enrollment details");
    };
    switch (enrollments.get(enrollmentId)) {
      case (null) { Runtime.trap("Enrollment does not exist") };
      case (?enrollment) { enrollment };
    };
  };

  public query ({ caller }) func getEnrollmentsByStudent(studentId : Text) : async [Enrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view enrollments");
    };

    // Students can only view their own enrollments, admin can view any student's enrollments
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (userId != studentId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Students can only view their own enrollments");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Students can only view their own enrollments");
        };
      };
    };

    let filtered = enrollments.values().filter(
      func(e) { e.studentId == studentId }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getEnrollmentsBySubject(subjectId : Text) : async [Enrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view enrollments");
    };

    // Faculty can view enrollments for their subjects, admin can view all
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (not isFacultyForSubject(userId, subjectId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view enrollments for their subjects");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view enrollments for their subjects");
        };
      };
    };

    let filtered = enrollments.values().filter(
      func(e) { e.subjectId == subjectId }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getEnrolledStudentsForSubject(subjectId : Text) : async [User] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view enrolled students");
    };

    // Faculty can view enrolled students for their subjects, admin can view all
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (not isFacultyForSubject(userId, subjectId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view enrolled students for their subjects");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view enrolled students for their subjects");
        };
      };
    };

    let enrollmentList = enrollments.values().toArray().filter(
      func(e) { e.subjectId == subjectId }
    );
    let studentIds = List.empty<Text>();
    for (enrollment in enrollmentList.values()) {
      studentIds.add(enrollment.studentId);
    };
    let students = List.empty<User>();
    for (studentId in studentIds.values()) {
      switch (users.get(studentId)) {
        case (null) {};
        case (?student) {
          if (student.role == #student) {
            students.add(student);
          };
        };
      };
    };
    students.toArray();
  };

  // Attendance Operations
  public shared ({ caller }) func markAttendance(record : AttendanceRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can mark attendance");
    };

    // Faculty can mark attendance for their subjects, admin can mark for any subject
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (not isFacultyForSubject(userId, record.subjectId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only mark attendance for their subjects");
        };
        // Verify the markedByFacultyId matches the caller (unless admin)
        if (record.markedByFacultyId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty ID mismatch");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only mark attendance for their subjects");
        };
      };
    };

    // Verify student is enrolled in the subject
    if (not isStudentEnrolledInSubject(record.studentId, record.subjectId)) {
      Runtime.trap("Student is not enrolled in this subject");
    };

    if (not isValidDate(record.date)) {
      Runtime.trap("Invalid date format. Use YYYY-MM-DD");
    };

    attendanceRecords.add(record.id, { record with createdAt = getCurrentTime() });
  };

  public query ({ caller }) func getAttendanceRecordsByStudent(studentId : Text) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view attendance records");
    };

    // Students can only view their own attendance, admin can view any student's attendance
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (userId != studentId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Students can only view their own attendance records");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Students can only view their own attendance records");
        };
      };
    };

    let filtered = attendanceRecords.values().filter(
      func(r) { r.studentId == studentId }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getAttendanceRecordsBySubject(subjectId : Text) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view attendance records");
    };

    // Faculty can view attendance for their subjects, admin can view all
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        if (not isFacultyForSubject(userId, subjectId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view attendance for their subjects");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Faculty can only view attendance for their subjects");
        };
      };
    };

    let filtered = attendanceRecords.values().filter(
      func(r) { r.subjectId == subjectId }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getAttendanceRecordsByDate(date : Text) : async [AttendanceRecord] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view attendance records by date");
    };

    let filtered = attendanceRecords.values().filter(
      func(r) { r.date == date }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getAttendanceSummary(studentId : Text, subjectId : Text) : async {
    totalClasses : Nat;
    attended : Nat;
    percentage : Float;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view attendance summary");
    };

    // Students can only view their own summary, faculty can view for their subjects, admin can view all
    switch (getUserIdFromPrincipal(caller)) {
      case (?userId) {
        let isOwnSummary = userId == studentId;
        let isFacultyForThisSubject = isFacultyForSubject(userId, subjectId);
        let isAdminUser = AccessControl.isAdmin(accessControlState, caller);
        
        if (not isOwnSummary and not isFacultyForThisSubject and not isAdminUser) {
          Runtime.trap("Unauthorized: Can only view your own attendance summary or summaries for your subjects");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own attendance summary");
        };
      };
    };

    let subjectRecords = attendanceRecords.values().toArray().filter(
      func(r) {
        r.studentId == studentId and r.subjectId == subjectId
      }
    );

    let totalClasses = subjectRecords.size();

    let attended = subjectRecords.values().foldLeft(
      0,
      func(count, record) {
        switch (record.status) {
          case (#present) { count + 1 };
          case (_) { count };
        };
      },
    );

    let percentage = calculateAttendancePercentage(attended, totalClasses);

    {
      totalClasses;
      attended;
      percentage;
    };
  };
};
