# Phase 5 Feature Matrix (`PHASE_5_FEATURE_MATRIX.md`)

This document provides a comprehensive inventory and audit of all user-facing features across the Next.js frontend and Flask + MySQL backend in the **Smart Task Organizer (STO)** application.

---

## Complete Application Feature Matrix

| Feature | Frontend Location | User Action | API Endpoint | Method | Database Entity | Real Data? | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| User Registration | `app/(auth)/signup/page.tsx` | Submit signup form (name, username, email, password) | `/api/auth/register` | `POST` | `User` | Yes | `WORKING` |
| User Login | `app/(auth)/login/page.tsx` | Submit login form (username, password) | `/api/auth/login` | `POST` | `User` | Yes | `WORKING` |
| User Logout | `components/layout/AppHeader.tsx` | Click "Sign out" in profile menu | `/api/auth/logout` | `POST` | `User` | Yes | `WORKING` |
| Session Hydration | `lib/auth-context.tsx` | App mount / page load with stored JWT token | `/api/auth/me` | `GET` | `User` | Yes | `WORKING` |
| Forgot Password | `app/(auth)/forgot-password/page.tsx` | Submit identifier (username or email) | `/api/auth/forgot-password` | `POST` | `PasswordResetToken`, `User` | Yes | `WORKING` |
| Dashboard Metrics & Activity | `app/(app)/dashboard/page.tsx` | View metrics, project/task summary, deadlines, activity | `/api/dashboard/summary` | `GET` | `User`, `Project`, `Task`, `Notification`, `PointHistory` | Yes | `WORKING` |
| Project Listing & Filter | `app/(app)/projects/page.tsx` | Search projects by text, filter by tab (All/Mine/Joined) | `/api/projects` | `GET` | `Project`, `ProjectMember` | Yes | `WORKING` |
| Project Creation | `components/projects/CreateProjectModal.tsx` | Fill title, description, deadline and click "Create project" | `/api/projects` | `POST` | `Project`, `ProjectMember` | Yes | `WORKING` |
| Project Details & Tasks | `app/(app)/projects/[id]/page.tsx` | View project metadata, task breakdown, members, requests | `/api/projects/:id` | `GET` | `Project`, `Task`, `ProjectMember`, `Request` | Yes | `WORKING` |
| Extend Project Deadline | `app/(app)/projects/[id]/page.tsx` | Click "Extend deadline" dialog confirm | `/api/projects/:id/deadline` | `PATCH` | `Project`, `Notification` | Yes | `WORKING` |
| Remove Project Member | `app/(app)/projects/[id]/page.tsx` | Click "Remove" member button in member list | `/api/projects/:id/members/:userId` | `DELETE` | `ProjectMember`, `Task` | Yes | `WORKING` |
| Request to Join Project | `components/projects/JoinProjectModal.tsx` | Select project, enter message, click "Send join request" | `/api/projects/:id/join-request` | `POST` | `Request`, `Notification` | Yes | `WORKING` |
| Task Listing & Search | `app/(app)/tasks/page.tsx` | Search assigned tasks, filter by status tab | `/api/tasks` | `GET` | `Task`, `Project` | Yes | `WORKING` |
| Create Task in Project | `components/tasks/CreateTaskModal.tsx` | Fill task form (title, desc, deadline, points, assignee) | `/api/projects/:id/tasks` | `POST` | `Task`, `Request`, `Notification` | Yes | `WORKING` |
| Task Details & History | `app/(app)/tasks/[id]/page.tsx` | View task details, status, points, deadline, assignee | `/api/tasks/:id` | `GET` | `Task`, `Project`, `User` | Yes | `WORKING` |
| Task Status Progression | `app/(app)/tasks/[id]/page.tsx` | Change status dropdown (To Do -> In Progress -> Submitted -> Completed) | `/api/tasks/:id/status` | `PATCH` | `Task`, `User`, `PointHistory`, `Notification` | Yes | `WORKING` |
| Accept Task Assignment | `app/(app)/tasks/[id]/page.tsx` | Click "Accept" on pending task assignment banner | `/api/tasks/:id/accept` | `POST` | `Task`, `Notification` | Yes | `WORKING` |
| Decline Task Assignment | `app/(app)/tasks/[id]/page.tsx` | Click "Decline" on pending task assignment banner | `/api/tasks/:id/decline` | `POST` | `Task`, `Notification` | Yes | `WORKING` |
| Requests Management | `app/(app)/requests/page.tsx` | View incoming/outgoing requests, click Accept/Decline | `/api/requests`, `/api/requests/:id` | `GET`, `PATCH` | `Request`, `ProjectMember`, `Task`, `Notification` | Yes | `WORKING` |
| Notification Feed & Count | `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | View unread count badge, notification feed, click notification | `/api/notifications` | `GET` | `Notification` | Yes | `WORKING` |
| Mark Notification Read | `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | Click single notification item | `/api/notifications/:id/read` | `PATCH` | `Notification` | Yes | `WORKING` |
| Mark All Notifications Read | `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | Click "Mark all as read" button | `/api/notifications/read-all` | `POST` | `Notification` | Yes | `WORKING` |
| Chat Channels Listing | `components/chat/ChatPanel.tsx`, `app/(app)/chat/page.tsx` | Select group or DM channel from sidebar | `/api/chat/channels` | `GET` | `ChatChannel`, `ChatMessage` | Yes | `WORKING` |
| View Chat Messages | `components/chat/ChatPanel.tsx` | Select channel to view chat message thread | `/api/chat/channels/:id/messages` | `GET` | `ChatMessage`, `User` | Yes | `WORKING` |
| Send Chat Message | `components/chat/ChatPanel.tsx` | Type message and click send button / press Enter | `/api/chat/channels/:id/messages` | `POST` | `ChatMessage` | Yes | `WORKING` |
| User Profile & Leaderboard | `app/(app)/profile/page.tsx` | View points, rank, activity charts, team leaderboard | `/api/users/:id`, `/api/users/leaderboard` | `GET` | `User`, `PointHistory` | Yes | `WORKING` |
| Update User Profile | `app/(app)/profile/page.tsx` | Click "Edit profile", update name/username/email, save | `/api/users/:id` | `PATCH` | `User` | Yes | `WORKING` |
| Admin Analytics Dashboard | `app/(app)/admin/page.tsx` | View executive stats (users, projects, tasks, charts) | `/api/admin/stats` | `GET` | `User`, `Project`, `Task` | Yes | `WORKING` |
| Admin Toggle User Role | `app/(app)/admin/page.tsx` | Click "Make admin" / "Revoke admin" on user row | `/api/admin/users/:id/role` | `PATCH` | `User` | Yes | `WORKING` |
| Admin Delete Project | `app/(app)/admin/page.tsx` | Click "Delete" project in admin projects table | `/api/admin/projects/:id` | `DELETE` | `Project`, `Task`, `ProjectMember` | Yes | `WORKING` |
| Admin Delete Task | `app/(app)/admin/page.tsx` | Click "Delete" task in admin tasks table | `/api/admin/tasks/:id` | `DELETE` | `Task` | Yes | `WORKING` |

---

## Status Summary

- **WORKING**: 31 / 31 features (100%)
- **PARTIALLY WORKING**: 0
- **MOCK DATA**: 0
- **NOT CONNECTED**: 0
- **BROKEN**: 0
- **MISSING BACKEND**: 0
- **MISSING FRONTEND**: 0
