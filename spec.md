# Academic ERP System

## Current State
Full Academic ERP with role-based dashboards (Admin, Faculty, Student). Currently has attendance module integrated into dashboards. No separate Marks/Grades module exists.

## Requested Changes (Diff)

### Add
- Marks module (separate from Attendance):
  - Mark entity: id, studentId, subjectId, examType (midterm/final/assignment/quiz), score, maxScore, remarks, recordedByFacultyId, createdAt
  - Admin: view all marks records across all subjects
  - Faculty: enter/edit marks per student per subject per exam type
  - Student: view own marks per subject, see score breakdown by exam type, view grade/percentage
- Dedicated sidebar section "Marks" in all three dashboards (Admin, Faculty, Student), separate from "Attendance"
- Backend APIs for marks CRUD

### Modify
- Attendance module stays as-is but is now clearly separated as its own sidebar section/module
- Faculty dashboard: Attendance and Marks are now two distinct top-level sidebar sections
- Admin dashboard: Attendance and Marks are now two distinct top-level sidebar sections
- Student dashboard: Attendance and Marks are now two distinct top-level sidebar sections

### Remove
- Nothing removed

## Implementation Plan
1. Backend (Motoko): Add Mark entity and CRUD APIs
2. Frontend:
   - Add Marks sidebar section to all three role dashboards
   - Admin Marks: table of all marks with subject/student/exam-type filters
   - Faculty Marks: select subject, select exam type, enter score per student, save; also view existing marks
   - Student Marks: per-subject marks breakdown table showing each exam type score and overall percentage
