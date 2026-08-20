# Form Audit (`FORM_AUDIT.md`)

This document provides a comprehensive audit of all forms and dialog inputs in the Next.js frontend, verifying client-side validation, backend validation, API submission, state handling, and database persistence.

---

## Form Audit Matrix

| Form Name | Component / Page File | Fields | Frontend Validation | Backend Validator / Endpoint | Duplicate Submission Guard | Loading State | Error State Handling | Database Persistence | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: |
| Registration Form | `app/(auth)/signup/page.tsx` | Name, Username, Email, Password | Inline validation (`validateName`, `validateUsername`, `validateEmail`, `validatePassword`) | `validate_registration` (`POST /api/auth/register`) | `loading` state disables submit button | `<Loader2>` spinner | Toast alert & field error messages | `User` row inserted in MySQL | `VERIFIED` |
| Login Form | `app/(auth)/login/page.tsx` | Username, Password | Inline check for non-empty fields | `validate_login` (`POST /api/auth/login`) | `loading` state disables submit button | `<Loader2>` spinner | Toast alert & `401` error alert banner | Verified against MySQL password hash | `VERIFIED` |
| Forgot Password Form | `app/(auth)/forgot-password/page.tsx` | Identifier (Username or Email) | Non-empty check | `POST /api/auth/forgot-password` | `loading` state disables submit button | `<Loader2>` spinner | Toast alert & error banner | `PasswordResetToken` row inserted in MySQL | `VERIFIED` |
| Create Project Form | `components/projects/CreateProjectModal.tsx` | Title, Description, Deadline | Title non-empty, deadline valid date | `validate_project_create` (`POST /api/projects`) | `loading` state disables submit button | `<Loader2>` spinner | Toast error message | `Project` & `ProjectMember` inserted in MySQL | `VERIFIED` |
| Join Project Form | `components/projects/JoinProjectModal.tsx` | Project ID, Message | Project selection required | `POST /api/projects/:id/join-request` | `loading` state disables submit button | `<Loader2>` spinner | Toast error message | `Request` row inserted in MySQL | `VERIFIED` |
| Create Task Form | `components/tasks/CreateTaskModal.tsx` | Title, Description, Deadline, Assignee, Points, Penalty | Title non-empty, deadline valid | `validate_task_create` (`POST /api/projects/:id/tasks`) | `loading` state disables submit button | `<Loader2>` spinner | Toast error message | `Task` row inserted in MySQL | `VERIFIED` |
| Profile Edit Form | `app/(app)/profile/page.tsx` | Name, Username, Email | Inline non-empty checks | `PATCH /api/users/:id` | `saving` state disables submit button | "Saving…" button state | Toast error message | `User` record updated in MySQL | `VERIFIED` |

---

## Form Audit Summary

- **Total Forms Audited**: 7
- **Forms with Frontend Validation**: 7 / 7 (100%)
- **Forms with Backend Validation**: 7 / 7 (100%)
- **Forms with Duplicate Submission Prevention**: 7 / 7 (100%)
- **Forms with Verified Database Persistence**: 7 / 7 (100%)
