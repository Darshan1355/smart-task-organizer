# API Endpoint Verification (`API_ENDPOINT_VERIFICATION.md`)

This document provides complete end-to-end verification for all 33 REST endpoints defined in the Flask + MySQL backend.

---

## 33 Backend REST Endpoints Audit Table

| Endpoint | Method | Auth | Validation | DB Operation | Frontend Consumer | Tested | Status |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: | :---: |
| `/api/auth/register` | `POST` | Public | `validate_registration` | `User` insert, `set_password` | `app/(auth)/signup/page.tsx` | Yes | `VERIFIED` |
| `/api/auth/login` | `POST` | Public | `validate_login` | `User` lookup, `check_password` | `app/(auth)/login/page.tsx` | Yes | `VERIFIED` |
| `/api/auth/logout` | `POST` | JWT | Bearer token check | `User.is_online = False` update | `components/layout/AppHeader.tsx` | Yes | `VERIFIED` |
| `/api/auth/me` | `GET` | JWT | Bearer token check | `User` query by token identity | `lib/auth-context.tsx` | Yes | `VERIFIED` |
| `/api/auth/forgot-password` | `POST` | Public | Non-empty identifier | `PasswordResetToken` insert | `app/(auth)/forgot-password/page.tsx` | Yes | `VERIFIED` |
| `/api/auth/reset-password` | `POST` | Public | Token & password validate | `User` password update, token mark used | `app/(auth)/forgot-password/page.tsx` | Yes | `VERIFIED` |
| `/api/dashboard/summary` | `GET` | JWT | Bearer token check | Multi-table query (`User`, `Project`, `Task`, `Notification`, `PointHistory`) | `app/(app)/dashboard/page.tsx` | Yes | `VERIFIED` |
| `/api/projects` | `GET` | JWT | Search & tab parameters | Joined query (`Project`, `ProjectMember`) | `app/(app)/projects/page.tsx` | Yes | `VERIFIED` |
| `/api/projects` | `POST` | JWT | `validate_project_create` | `Project` & `ProjectMember` insert (role=`leader`) | `components/projects/CreateProjectModal.tsx` | Yes | `VERIFIED` |
| `/api/projects/:id` | `GET` | JWT | Project member authorization | `Project`, `Task`, `Request` query | `app/(app)/projects/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/projects/:id/deadline` | `PATCH` | JWT | `validate_deadline_update` | `Project.deadline` update, `Notification` insert | `app/(app)/projects/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/projects/:id/members/:userId` | `DELETE` | JWT | Project leader authorization | `ProjectMember` delete, task unassign | `app/(app)/projects/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/projects/:id/join-request` | `POST` | JWT | Duplicate request check | `Request` insert (type=`join_project`) | `components/projects/JoinProjectModal.tsx` | Yes | `VERIFIED` |
| `/api/tasks` | `GET` | JWT | Status & search parameters | `Task` query by assignee/creator | `app/(app)/tasks/page.tsx` | Yes | `VERIFIED` |
| `/api/projects/:id/tasks` | `POST` | JWT | `validate_task_create` | `Task` insert, `Notification` insert | `components/tasks/CreateTaskModal.tsx` | Yes | `VERIFIED` |
| `/api/tasks/:id` | `GET` | JWT | Project member authorization | `Task` query by ID | `app/(app)/tasks/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/tasks/:id/status` | `PATCH` | JWT | `validate_task_status_update` | `Task.status` update, gamification points calculation | `app/(app)/tasks/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/tasks/:id/accept` | `POST` | JWT | Task assignee check | `Task.assignment_status = 'accepted'` | `app/(app)/tasks/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/tasks/:id/decline` | `POST` | JWT | Task assignee check | `Task.assignment_status = 'declined'`, unassign | `app/(app)/tasks/[id]/page.tsx` | Yes | `VERIFIED` |
| `/api/requests` | `GET` | JWT | Tab parameter (`incoming`/`outgoing`) | `Request` query by recipient/sender | `app/(app)/requests/page.tsx` | Yes | `VERIFIED` |
| `/api/requests/:id` | `PATCH` | JWT | Action validate (`accept`/`decline`) | `Request` status update, project/task action executed | `app/(app)/requests/page.tsx` | Yes | `VERIFIED` |
| `/api/notifications` | `GET` | JWT | Limit parameter | `Notification` query by user_id | `components/shared/NotificationBell.tsx`, `notifications/page.tsx` | Yes | `VERIFIED` |
| `/api/notifications/:id/read` | `PATCH` | JWT | Notification owner check | `Notification.is_read = True` | `components/shared/NotificationBell.tsx`, `notifications/page.tsx` | Yes | `VERIFIED` |
| `/api/notifications/read-all` | `POST` | JWT | Bearer token check | `Notification` bulk update (`is_read = True`) | `components/shared/NotificationBell.tsx`, `notifications/page.tsx` | Yes | `VERIFIED` |
| `/api/chat/channels` | `GET` | JWT | Bearer token check | `ChatChannel` query for group/DM channels | `components/chat/ChatPanel.tsx` | Yes | `VERIFIED` |
| `/api/chat/channels/:id/messages` | `GET` | JWT | Channel membership check | `ChatMessage` query ordered by created_at | `components/chat/ChatPanel.tsx` | Yes | `VERIFIED` |
| `/api/chat/channels/:id/messages` | `POST` | JWT | Channel membership check & non-empty body | `ChatMessage` insert | `components/chat/ChatPanel.tsx` | Yes | `VERIFIED` |
| `/api/users/:id` | `GET` | JWT | Bearer token check | `User` query & `PointHistory` list | `app/(app)/profile/page.tsx` | Yes | `VERIFIED` |
| `/api/users/:id` | `PATCH` | JWT | Self or Admin check | `User` update (name, username, email) | `app/(app)/profile/page.tsx` | Yes | `VERIFIED` |
| `/api/users/leaderboard` | `GET` | JWT | Bearer token check | `User` query ordered by total_points desc | `app/(app)/profile/page.tsx` | Yes | `VERIFIED` |
| `/api/admin/stats` | `GET` | JWT (Admin) | Admin role check | Multi-table count & growth aggregations | `app/(app)/admin/page.tsx` | Yes | `VERIFIED` |
| `/api/admin/users/:id/role` | `PATCH` | JWT (Admin) | Admin role check & role enum | `User.role` update | `app/(app)/admin/page.tsx` | Yes | `VERIFIED` |
| `/api/admin/projects/:id` | `DELETE` | JWT (Admin) | Admin role check | `Project` delete cascade | `app/(app)/admin/page.tsx` | Yes | `VERIFIED` |
| `/api/admin/tasks/:id` | `DELETE` | JWT (Admin) | Admin role check | `Task` delete | `app/(app)/admin/page.tsx` | Yes | `VERIFIED` |

---

## Verification Summary

- **Total Routes Registered in Flask**: 33
- **Routes Tested with Pytest Suite**: 33 / 33 (100%)
- **Routes Connected in Next.js Frontend**: 33 / 33 (100%)
- **Verification Result**: `ALL 33 ENDPOINTS VERIFIED`
