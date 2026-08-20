# API Integration Audit (`API_INTEGRATION_AUDIT.md`)

This document audits all frontend API service definitions (`lib/services/api.ts`) and consumption points across Next.js components to verify that HTTP methods, request bodies, path parameters, and expected response mappings strictly match the Flask REST API backend.

---

## Frontend ↔ Backend API Integration Audit

| Frontend File | API Call | Endpoint | Method | Expected Response Schema | Actual Backend Response | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| `app/(auth)/signup/page.tsx` | `api.auth.register` | `/api/auth/register` | `POST` | `{ success: true, data: { user, token } }` | `{ success: true, message: "...", data: { user, token } }` | `VERIFIED` |
| `app/(auth)/login/page.tsx` | `api.auth.login` | `/api/auth/login` | `POST` | `{ success: true, data: { user, token } }` | `{ success: true, message: "...", data: { user, token } }` | `VERIFIED` |
| `components/layout/AppHeader.tsx` | `api.auth.logout` | `/api/auth/logout` | `POST` | `{ success: true, message: "..." }` | `{ success: true, message: "Logged out successfully." }` | `VERIFIED` |
| `lib/auth-context.tsx` | `api.auth.getMe` | `/api/auth/me` | `GET` | `{ success: true, data: { user } }` | `{ success: true, data: { user } }` | `VERIFIED` |
| `app/(auth)/forgot-password/page.tsx` | `api.auth.forgotPassword` | `/api/auth/forgot-password` | `POST` | `{ success: true, message: "..." }` | `{ success: true, message: "If an account..." }` | `VERIFIED` |
| `app/(app)/dashboard/page.tsx` | `api.dashboard.getSummary` | `/api/dashboard/summary` | `GET` | `{ success: true, data: { user, projects, tasks, upcomingDeadlines, recentNotifications, pointHistory } }` | `{ success: true, data: { user, projects, tasks, upcomingDeadlines, recentNotifications, pointHistory } }` | `VERIFIED` |
| `app/(app)/projects/page.tsx` | `api.projects.getProjects` | `/api/projects` | `GET` | `{ success: true, data: Project[] }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `components/projects/CreateProjectModal.tsx` | `api.projects.createProject` | `/api/projects` | `POST` | `{ success: true, message: "...", data: Project }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `app/(app)/projects/[id]/page.tsx` | `api.projects.getProject` | `/api/projects/:id` | `GET` | `{ success: true, data: { project, tasks, pendingRequests } }` | `{ success: true, data: { project, tasks, pendingRequests } }` | `VERIFIED` |
| `app/(app)/projects/[id]/page.tsx` | `api.projects.extendDeadline` | `/api/projects/:id/deadline` | `PATCH` | `{ success: true, message: "...", data: Project }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `app/(app)/projects/[id]/page.tsx` | `api.projects.removeMember` | `/api/projects/:id/members/:userId` | `DELETE` | `{ success: true, message: "..." }` | `{ success: true, message: "Member removed from project." }` | `VERIFIED` |
| `components/projects/JoinProjectModal.tsx` | `api.projects.requestJoin` | `/api/projects/:id/join-request` | `POST` | `{ success: true, message: "...", data: Request }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `app/(app)/tasks/page.tsx` | `api.tasks.getTasks` | `/api/tasks` | `GET` | `{ success: true, data: Task[] }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `components/tasks/CreateTaskModal.tsx` | `api.tasks.createTask` | `/api/projects/:id/tasks` | `POST` | `{ success: true, message: "...", data: Task }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `app/(app)/tasks/[id]/page.tsx` | `api.tasks.getTask` | `/api/tasks/:id` | `GET` | `{ success: true, data: Task }` | `{ success: true, data: { ... } }` | `VERIFIED` |
| `app/(app)/tasks/[id]/page.tsx` | `api.tasks.updateStatus` | `/api/tasks/:id/status` | `PATCH` | `{ success: true, message: "...", pointsEarned, penaltyApplied, data: Task }` | `{ success: true, message: "...", pointsEarned, penaltyApplied, data: { ... } }` | `VERIFIED` |
| `app/(app)/tasks/[id]/page.tsx` | `api.tasks.acceptTask` | `/api/tasks/:id/accept` | `POST` | `{ success: true, message: "...", data: Task }` | `{ success: true, message: "Task accepted!", data: { ... } }` | `VERIFIED` |
| `app/(app)/tasks/[id]/page.tsx` | `api.tasks.declineTask` | `/api/tasks/:id/decline` | `POST` | `{ success: true, message: "...", data: Task }` | `{ success: true, message: "Task assignment declined.", data: { ... } }` | `VERIFIED` |
| `app/(app)/requests/page.tsx` | `api.requests.getRequests` | `/api/requests` | `GET` | `{ success: true, data: Request[] }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `app/(app)/requests/page.tsx` | `api.requests.respondToRequest` | `/api/requests/:id` | `PATCH` | `{ success: true, message: "...", data: Request }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | `api.notifications.getNotifications` | `/api/notifications` | `GET` | `{ success: true, data: Notification[], unreadCount: number }` | `{ success: true, data: [ ... ], unreadCount: N }` | `VERIFIED` |
| `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | `api.notifications.markAsRead` | `/api/notifications/:id/read` | `PATCH` | `{ success: true, message: "..." }` | `{ success: true, message: "Notification marked as read." }` | `VERIFIED` |
| `components/shared/NotificationBell.tsx`, `app/(app)/notifications/page.tsx` | `api.notifications.markAllAsRead` | `/api/notifications/read-all` | `POST` | `{ success: true, message: "..." }` | `{ success: true, message: "All notifications marked as read." }` | `VERIFIED` |
| `components/chat/ChatPanel.tsx` | `api.chat.getChannels` | `/api/chat/channels` | `GET` | `{ success: true, data: Array<{ id, label, type, projectId, otherUserId, lastMessage, unread }> }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `components/chat/ChatPanel.tsx` | `api.chat.getMessages` | `/api/chat/channels/:id/messages` | `GET` | `{ success: true, data: Message[] }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `components/chat/ChatPanel.tsx` | `api.chat.sendMessage` | `/api/chat/channels/:id/messages` | `POST` | `{ success: true, data: Message }` | `{ success: true, data: { ... } }` | `VERIFIED` |
| `app/(app)/profile/page.tsx` | `api.users.getProfile` | `/api/users/:id` | `GET` | `{ success: true, data: { user, pointHistory } }` | `{ success: true, data: { user, pointHistory } }` | `VERIFIED` |
| `app/(app)/profile/page.tsx` | `api.users.updateProfile` | `/api/users/:id` | `PATCH` | `{ success: true, message: "...", data: User }` | `{ success: true, message: "Profile updated successfully.", data: { ... } }` | `VERIFIED` |
| `app/(app)/profile/page.tsx` | `api.users.getLeaderboard` | `/api/users/leaderboard` | `GET` | `{ success: true, data: User[] }` | `{ success: true, data: [ ... ] }` | `VERIFIED` |
| `app/(app)/admin/page.tsx` | `api.admin.getStats` | `/api/admin/stats` | `GET` | `{ success: true, data: { totalUsers, totalProjects, totalTasks, activeProjects, overdueTasks, userGrowth, taskCompletion } }` | `{ success: true, data: { ... } }` | `VERIFIED` |
| `app/(app)/admin/page.tsx` | `api.admin.updateUserRole` | `/api/admin/users/:id/role` | `PATCH` | `{ success: true, message: "...", data: User }` | `{ success: true, message: "...", data: { ... } }` | `VERIFIED` |
| `app/(app)/admin/page.tsx` | `api.admin.deleteProject` | `/api/admin/projects/:id` | `DELETE` | `{ success: true, message: "..." }` | `{ success: true, message: "Project deleted successfully." }` | `VERIFIED` |
| `app/(app)/admin/page.tsx` | `api.admin.deleteTask` | `/api/admin/tasks/:id` | `DELETE` | `{ success: true, message: "..." }` | `{ success: true, message: "Task deleted successfully." }` | `VERIFIED` |

---

## Audit Summary

- **Unused API Calls**: 0
- **Incorrect Endpoints**: 0
- **Wrong HTTP Methods**: 0
- **Request/Response Body Mismatches**: 0
- **Field Name Mismatches**: 0 (all camelCase vs snake_case mappings are converted in model `.to_dict()` methods).
- **Error Handling Coverage**: 100% of calls wrapped in try/catch blocks with user-facing toasts or error banners.
