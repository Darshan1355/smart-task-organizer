# Smart Task Organizer — Backend Analysis & Specifications (Phase 1)

## A. Frontend Overview

**Smart Task Organizer (STO)** is a comprehensive task and project management web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Shadcn UI**. The platform features gamification mechanics (points and penalties), project membership workflows, task assignment lifecycle management, real-time team and direct messaging, notifications, user profiles with leaderboards, and an administrative control panel.

### Key Application Workflows & Features:
1. **User Authentication & Profiles**:
   - Multi-role access control (`admin` and `member`).
   - Profile management, including level tiers (`Starter`, `Contributor`, `Achiever`, `Expert`, `Legend`) based on net total points (`totalPoints - totalPenalty`).
   - Team leaderboard ranking based on points earned through on-time task completions.
2. **Project Management**:
   - Project creation with title, description, deadline, and assigned leader.
   - Project membership management (project leaders can remove members, extend deadlines, and manage tasks).
   - Filtering and browsing projects by role (`All`, `Leading`, `Member`).
   - Project status lifecycle (`Not Started`, `In Progress`, `Completed`, `Overdue`).
3. **Task & Gamification Engine**:
   - Leader-assigned or self-created tasks tied to specific projects.
   - Task assignment workflow: Tasks assigned to members require explicit `accept` or `decline` confirmation.
   - Status pipeline: `To Do` → `In Progress` → `Submitted` → `Completed` / `Overdue`.
   - Points system: Reward points added upon on-time completion; penalty points applied upon overdue transition.
4. **Request & Approval System**:
   - Project Join Requests: Non-members submit requests to join projects; project leaders approve/decline.
   - Task Assignment Requests: Project leaders assign tasks; assignees accept/decline.
5. **Real-time Team & Direct Messaging (Chat)**:
   - Group chat channels bound to individual projects (`${projectId}-group`).
   - Direct messaging channels between team members (`dm-${userId}`).
6. **Notification System**:
   - In-app notification bell and notifications management page for task assignments, deadline warnings, join request updates, point rewards, and admin announcements.
7. **Admin Dashboard**:
   - Executive system overview: total users, active projects, total tasks, overdue task alerts, user growth analytics, and task completion metrics.
   - User role management (promoting members to admin / revoking admin status).
   - Administrative deletion of projects and tasks.

---

## B. Pages and Backend Requirements

| Frontend Page | Backend Requirement | Database Entity | API Required |
| :--- | :--- | :--- | :--- |
| `app/(auth)/login/page.tsx` | Authenticate user credentials, check password hash, issue JWT token in HTTP-only cookie. | `users` | `POST /api/auth/login` |
| `app/(auth)/signup/page.tsx` | Register new user, validate unique username/email, hash password, create user record. | `users` | `POST /api/auth/register` |
| `app/(auth)/forgot-password/page.tsx` | Validate email/username, generate password reset token, send reset link. | `password_resets`, `users` | `POST /api/auth/forgot-password` |
| `app/(app)/dashboard/page.tsx` | Fetch logged-in user summary stats, active/overdue tasks, point history, upcoming deadlines, recent notifications. | `users`, `projects`, `tasks`, `notifications`, `point_histories` | `GET /api/dashboard/summary` |
| `app/(app)/projects/page.tsx` | Fetch paginated list of projects with search, filter (all/leading/member), progress stats, and member avatars. | `projects`, `project_members`, `users`, `tasks` | `GET /api/projects` |
| `components/projects/CreateProjectModal.tsx` | Create new project, automatically assign creator as project leader member. | `projects`, `project_members` | `POST /api/projects` |
| `components/projects/JoinProjectModal.tsx` | Browse available projects, submit a `project_join` request to the project leader. | `projects`, `requests`, `notifications` | `POST /api/projects/:id/join-request` |
| `app/(app)/projects/[id]/page.tsx` | Fetch project details, members, task breakdown, pending join requests, and group chat. | `projects`, `project_members`, `tasks`, `requests`, `users` | `GET /api/projects/:id` |
| `app/(app)/projects/[id]/page.tsx` (Extend Deadline) | Update project deadline, notify all project members. | `projects`, `notifications` | `PATCH /api/projects/:id/deadline` |
| `app/(app)/projects/[id]/page.tsx` (Remove Member) | Remove user from project, unassign incomplete tasks assigned to them. | `project_members`, `tasks` | `DELETE /api/projects/:id/members/:userId` |
| `app/(app)/tasks/page.tsx` | Fetch paginated tasks assigned to the logged-in user with status/search filtering. | `tasks`, `projects`, `users` | `GET /api/tasks` |
| `app/(app)/tasks/[id]/page.tsx` | Fetch single task details, project context, assignee profile, and points/penalty metrics. | `tasks`, `projects`, `users` | `GET /api/tasks/:id` |
| `app/(app)/tasks/[id]/page.tsx` (Status update) | Update task status (`To Do`, `In Progress`, `Submitted`, `Completed`), calculate points/penalties. | `tasks`, `users`, `point_histories`, `notifications` | `PATCH /api/tasks/:id/status` |
| `app/(app)/tasks/[id]/page.tsx` (Accept/Decline) | Accept or decline assigned task assignment request. | `tasks`, `requests`, `notifications` | `POST /api/tasks/:id/accept`, `POST /api/tasks/:id/decline` |
| `components/tasks/CreateTaskModal.tsx` | Create or update a task within a project, issue assignment request to assignee. | `tasks`, `requests`, `notifications` | `POST /api/projects/:id/tasks`, `PATCH /api/tasks/:id` |
| `app/(app)/requests/page.tsx` | Fetch incoming & outgoing requests (`project_join` and `task_assignment`). Accept/Decline requests. | `requests`, `project_members`, `tasks`, `notifications` | `GET /api/requests`, `PATCH /api/requests/:id` |
| `app/(app)/chat/page.tsx` & `ChatPanel.tsx` | Fetch chat channels (project group & DMs), message history, send new messages, real-time push. | `chat_channels`, `chat_messages`, `users` | `GET /api/chat/channels`, `GET /api/chat/channels/:id/messages`, `POST /api/chat/channels/:id/messages`, `WS /ws/chat` |
| `app/(app)/profile/page.tsx` | Fetch user profile, point history time-series, rank tier, task breakdown, team leaderboard. Update profile. | `users`, `tasks`, `projects`, `point_histories` | `GET /api/users/:id`, `PATCH /api/users/:id`, `GET /api/users/leaderboard` |
| `app/(app)/notifications/page.tsx` & `NotificationBell.tsx` | Fetch notifications for user, mark single notification as read, mark all notifications as read. | `notifications` | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `POST /api/notifications/read-all` |
| `app/(app)/admin/page.tsx` | Fetch system metrics, user growth chart, task completion chart, manage user roles, delete projects/tasks. | `users`, `projects`, `tasks`, `notifications` | `GET /api/admin/stats`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/projects/:id`, `DELETE /api/admin/tasks/:id` |

---

## C. Database Entities

### 1. `users`
- **Entity Name**: User
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `name` VARCHAR(100) NOT NULL
  - `username` VARCHAR(20) UNIQUE NOT NULL
  - `email` VARCHAR(255) UNIQUE NOT NULL
  - `password_hash` VARCHAR(255) NOT NULL
  - `role` ENUM('admin', 'member') DEFAULT 'member' NOT NULL
  - `avatar_url` VARCHAR(500) NULL
  - `total_points` INT DEFAULT 0 NOT NULL
  - `total_penalty` INT DEFAULT 0 NOT NULL
  - `is_online` BOOLEAN DEFAULT FALSE NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
  - `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
- **Relationships**:
  - Has many `projects` (as `leader_id`)
  - Has many `project_members`
  - Has many `tasks` (as `assignee_id` or `created_by`)
  - Has many `requests` (as `from_user_id` or `to_user_id`)
  - Has many `notifications`
  - Has many `chat_messages`
  - Has many `point_histories`

### 2. `projects`
- **Entity Name**: Project
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `title` VARCHAR(255) NOT NULL
  - `description` TEXT NULL
  - `status` ENUM('Not Started', 'In Progress', 'Completed', 'Overdue') DEFAULT 'Not Started' NOT NULL
  - `deadline` DATE NOT NULL
  - `leader_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
  - `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**: `leader_id` REFERENCES `users(id)`
- **Relationships**:
  - Belongs to `users` (Leader)
  - Has many `project_members` (CASCADE DELETE)
  - Has many `tasks` (CASCADE DELETE)
  - Has many `requests` (CASCADE DELETE)
  - Has one `chat_channels` (Group channel)

### 3. `project_members`
- **Entity Name**: ProjectMember
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `project_id` VARCHAR(36) NOT NULL (FK -> `projects.id`)
  - `user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `role` ENUM('leader', 'member') DEFAULT 'member' NOT NULL
  - `joined_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `project_id` REFERENCES `projects(id)` ON DELETE CASCADE
  - `user_id` REFERENCES `users(id)` ON DELETE CASCADE
- **Unique Constraints**: UNIQUE(`project_id`, `user_id`)

### 4. `tasks`
- **Entity Name**: Task
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `project_id` VARCHAR(36) NOT NULL (FK -> `projects.id`)
  - `title` VARCHAR(255) NOT NULL
  - `description` TEXT NULL
  - `status` ENUM('To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue') DEFAULT 'To Do' NOT NULL
  - `deadline` DATE NOT NULL
  - `assignee_id` VARCHAR(36) NULL (FK -> `users.id`)
  - `created_by` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `points` INT DEFAULT 10 NOT NULL
  - `penalty` INT DEFAULT 5 NOT NULL
  - `assignment_status` ENUM('pending', 'accepted', 'declined') DEFAULT 'accepted' NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
  - `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `project_id` REFERENCES `projects(id)` ON DELETE CASCADE
  - `assignee_id` REFERENCES `users(id)` ON DELETE SET NULL
  - `created_by` REFERENCES `users(id)`

### 5. `requests`
- **Entity Name**: Request
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `type` ENUM('project_join', 'task_assignment') NOT NULL
  - `status` ENUM('pending', 'accepted', 'declined') DEFAULT 'pending' NOT NULL
  - `from_user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `to_user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `project_id` VARCHAR(36) NULL (FK -> `projects.id`)
  - `task_id` VARCHAR(36) NULL (FK -> `tasks.id`)
  - `message` TEXT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
  - `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `from_user_id` REFERENCES `users(id)` ON DELETE CASCADE
  - `to_user_id` REFERENCES `users(id)` ON DELETE CASCADE
  - `project_id` REFERENCES `projects(id)` ON DELETE CASCADE
  - `task_id` REFERENCES `tasks(id)` ON DELETE CASCADE

### 6. `notifications`
- **Entity Name**: Notification
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `title` VARCHAR(255) NOT NULL
  - `body` TEXT NOT NULL
  - `type` ENUM('task', 'project', 'request', 'deadline', 'admin', 'points') NOT NULL
  - `is_read` BOOLEAN DEFAULT FALSE NOT NULL
  - `link_to` VARCHAR(255) NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**: `user_id` REFERENCES `users(id)` ON DELETE CASCADE

### 7. `chat_channels`
- **Entity Name**: ChatChannel
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `type` ENUM('group', 'dm') NOT NULL
  - `project_id` VARCHAR(36) NULL (FK -> `projects.id`)
  - `user1_id` VARCHAR(36) NULL (FK -> `users.id`)
  - `user2_id` VARCHAR(36) NULL (FK -> `users.id`)
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `project_id` REFERENCES `projects(id)` ON DELETE CASCADE
  - `user1_id` REFERENCES `users(id)` ON DELETE CASCADE
  - `user2_id` REFERENCES `users(id)` ON DELETE CASCADE

### 8. `chat_messages`
- **Entity Name**: ChatMessage
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `channel_id` VARCHAR(36) NOT NULL (FK -> `chat_channels.id`)
  - `sender_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `body` TEXT NOT NULL
  - `status` ENUM('sent', 'pending', 'failed') DEFAULT 'sent' NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `channel_id` REFERENCES `chat_channels(id)` ON DELETE CASCADE
  - `sender_id` REFERENCES `users(id)` ON DELETE CASCADE

### 9. `point_histories`
- **Entity Name**: PointHistory
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `task_id` VARCHAR(36) NULL (FK -> `tasks.id`)
  - `points` INT DEFAULT 0 NOT NULL
  - `penalty` INT DEFAULT 0 NOT NULL
  - `reason` VARCHAR(255) NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Foreign Keys**:
  - `user_id` REFERENCES `users(id)` ON DELETE CASCADE
  - `task_id` REFERENCES `tasks(id)` ON DELETE SET NULL

### 10. `password_resets`
- **Entity Name**: PasswordReset
- **Primary Key**: `id` (VARCHAR(36), UUID v4)
- **Fields**:
  - `id` VARCHAR(36) PK
  - `user_id` VARCHAR(36) NOT NULL (FK -> `users.id`)
  - `token` VARCHAR(255) UNIQUE NOT NULL
  - `expires_at` TIMESTAMP NOT NULL
  - `used` BOOLEAN DEFAULT FALSE NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL

---

## D. API Specification

| Method | Endpoint | Purpose | Auth Required | Request Body / Query Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register user | No | `{ name, username, password }` | `{ success: true, user, token }` |
| `POST` | `/api/auth/login` | Authenticate user | No | `{ username, password }` | `{ success: true, user, token }` |
| `POST` | `/api/auth/logout` | Clear auth cookie | Yes | None | `{ success: true, message: "Logged out" }` |
| `GET` | `/api/auth/me` | Fetch active session | Yes | Header `Authorization: Bearer <token>` | `{ user: User }` |
| `POST` | `/api/auth/forgot-password` | Request reset link | No | `{ identifier }` | `{ success: true, message: "Link sent" }` |
| `POST` | `/api/auth/reset-password` | Set new password | No | `{ token, newPassword }` | `{ success: true, message: "Password updated" }` |
| `GET` | `/api/dashboard/summary` | Fetch dashboard stats | Yes | None | `{ userStats, activeProjects, activeTasks, upcoming, recentNotifs }` |
| `GET` | `/api/projects` | List user projects | Yes | Query `?search=&tab=all|leading|member&page=1` | `{ projects: Project[], total: number }` |
| `POST` | `/api/projects` | Create project | Yes | `{ title, description, deadline }` | `{ project: Project }` |
| `GET` | `/api/projects/:id` | Fetch project details | Yes | Path `:id` | `{ project: Project, members: Member[], tasks: Task[], pendingRequests: Request[] }` |
| `PATCH` | `/api/projects/:id/deadline` | Extend deadline | Yes (Leader) | `{ newDeadline: "YYYY-MM-DD" }` | `{ project: Project }` |
| `DELETE` | `/api/projects/:id/members/:userId` | Remove member | Yes (Leader) | Path `:id`, `:userId` | `{ success: true, message: "Member removed" }` |
| `POST` | `/api/projects/:id/join-request` | Submit join request | Yes | `{ message?: string }` | `{ request: Request }` |
| `GET` | `/api/tasks` | List assigned tasks | Yes | Query `?status=&search=&page=1` | `{ tasks: Task[], total: number }` |
| `POST` | `/api/projects/:id/tasks` | Create task | Yes (Leader) | `{ title, description, deadline, assigneeId, points, penalty }` | `{ task: Task }` |
| `GET` | `/api/tasks/:id` | Fetch task details | Yes | Path `:id` | `{ task: Task, project: Project, assignee: User }` |
| `PATCH` | `/api/tasks/:id` | Update task details | Yes (Leader) | `{ title, description, deadline, assigneeId, points, penalty }` | `{ task: Task }` |
| `PATCH` | `/api/tasks/:id/status` | Change task status | Yes (Assignee) | `{ status: TaskStatus }` | `{ task: Task, pointsEarned, penaltyApplied }` |
| `POST` | `/api/tasks/:id/accept` | Accept task assignment | Yes (Assignee) | Path `:id` | `{ task: Task }` |
| `POST` | `/api/tasks/:id/decline` | Decline task assignment| Yes (Assignee) | Path `:id` | `{ task: Task }` |
| `GET` | `/api/requests` | List user requests | Yes | Query `?tab=incoming|outgoing` | `{ requests: Request[] }` |
| `PATCH` | `/api/requests/:id` | Accept/decline request | Yes | `{ action: "accept" \| "decline" }` | `{ request: Request }` |
| `GET` | `/api/notifications` | Fetch user notifications | Yes | Query `?limit=20` | `{ notifications: Notification[], unreadCount: number }` |
| `PATCH` | `/api/notifications/:id/read` | Mark single notification read | Yes | Path `:id` | `{ success: true }` |
| `POST` | `/api/notifications/read-all` | Mark all notifications read | Yes | None | `{ success: true }` |
| `GET` | `/api/chat/channels` | List user chat channels | Yes | None | `{ channels: Channel[] }` |
| `GET` | `/api/chat/channels/:id/messages` | List messages in channel | Yes | Path `:id`, Query `?limit=50` | `{ messages: Message[] }` |
| `POST` | `/api/chat/channels/:id/messages` | Send message | Yes | Path `:id`, Body `{ body: string }` | `{ message: Message }` |
| `GET` | `/api/users/:id` | Fetch user profile | Yes | Path `:id` | `{ user: User, pointHistory: PointHistory[], rank: string }` |
| `PATCH` | `/api/users/:id` | Update own profile | Yes (Self) | `{ name, username, email }` | `{ user: User }` |
| `GET` | `/api/users/leaderboard` | Fetch team leaderboard | Yes | None | `{ leaderboard: User[] }` |
| `GET` | `/api/admin/stats` | System-wide statistics | Yes (Admin) | None | `{ totalUsers, totalProjects, totalTasks, overdueTasks, userGrowth, taskCompletion }` |
| `PATCH` | `/api/admin/users/:id/role` | Change user role | Yes (Admin) | `{ role: "admin" \| "member" }` | `{ user: User }` |
| `DELETE` | `/api/admin/projects/:id` | Admin delete project | Yes (Admin) | Path `:id` | `{ success: true }` |
| `DELETE` | `/api/admin/tasks/:id` | Admin delete task | Yes (Admin) | Path `:id` | `{ success: true }` |

---

## E. Authentication Flow

```
+----------------+              +-------------------+              +--------------------+
|                |  Credentials |                   | Verify Hash  |                    |
| Next.js Client | -----------> | Express Backend   | -----------> | MySQL Database     |
|                |              |                   |              |                    |
|                | <----------- |                   | <----------- |                    |
|                |  Set Cookie  +---------+---------+  User Record +--------------------+
+----------------+  (JWT Token)           |
                                          | Verify JWT Middleware
                                          v
                                +-------------------+
                                | Protected Routes  |
                                | & Role Check      |
                                +-------------------+
```

1. **Registration Flow**:
   - User submits `name`, `username`, `password` at `/signup`.
   - Backend validates input rules (username max 10 chars, password requirements).
   - Password is hashed using `bcrypt` (salt rounds: 10) or `argon2id`.
   - User record created with default `role: 'member'`, `total_points: 0`, `total_penalty: 0`.
   - JWT access token generated and returned in an `HTTP-only`, `SameSite=Lax`, `Secure` cookie (or JSON response for mobile clients).

2. **Login Flow**:
   - User submits `username` and `password` at `/login`.
   - Backend queries user by `username`. If missing, returns `401 Unauthorized` ("Invalid username or password").
   - Backend compares password plaintext with `password_hash` via `bcrypt.compare()`.
   - Upon match, signs JWT payload: `{ userId, username, role, exp: 7d }`.
   - Returns signed JWT in HTTP-only cookie + sanitized user profile JSON object.

3. **Logout Flow**:
   - Client triggers `/logout`.
   - Backend clears the auth cookie and updates `is_online = FALSE` in database.

4. **Protected Routes & Role Authorization Middleware**:
   - Middleware `requireAuth`: Extracts JWT token from HTTP cookie or `Authorization: Bearer <token>` header. Verifies signature with `JWT_SECRET`. Attaches `req.user` to Express Request context.
   - Middleware `requireRole(role)`: Checks `req.user.role === 'admin'`. If unauthorized, responds with `403 Forbidden` ("Access denied: Administrator privilege required").
   - Middleware `requireProjectLeader(projectId)`: Ensures user is the designated leader of the target project before allowing deadline extensions, task additions, or member removals.

5. **Token Expiration & Refresh**:
   - Access token expires in 7 days (or 15-minute access token + 7-day refresh token pattern).

---

## F. Frontend → Backend Mapping

| Frontend User Action | Component / Trigger | HTTP Method | Target API Endpoint |
| :--- | :--- | :--- | :--- |
| Submit Login Form | `app/(auth)/login/page.tsx` (`handleSubmit`) | `POST` | `/api/auth/login` |
| Submit Registration | `app/(auth)/signup/page.tsx` (`handleSubmit`) | `POST` | `/api/auth/register` |
| Request Password Reset | `app/(auth)/forgot-password/page.tsx` | `POST` | `/api/auth/forgot-password` |
| Click Logout | `components/layout/AppHeader.tsx` | `POST` | `/api/auth/logout` |
| Load Dashboard View | `app/(app)/dashboard/page.tsx` (`useEffect`) | `GET` | `/api/dashboard/summary` |
| Filter/Search Projects | `app/(app)/projects/page.tsx` | `GET` | `/api/projects?search=&tab=` |
| Submit New Project Form | `components/projects/CreateProjectModal.tsx` | `POST` | `/api/projects` |
| Submit Project Join Request | `components/projects/JoinProjectModal.tsx` | `POST` | `/api/projects/:id/join-request` |
| Extend Project Deadline | `app/(app)/projects/[id]/page.tsx` | `PATCH` | `/api/projects/:id/deadline` |
| Remove Member from Project | `app/(app)/projects/[id]/page.tsx` | `DELETE` | `/api/projects/:id/members/:userId` |
| Submit New Task Form | `components/tasks/CreateTaskModal.tsx` | `POST` | `/api/projects/:id/tasks` |
| Update Existing Task | `components/tasks/CreateTaskModal.tsx` (edit mode) | `PATCH` | `/api/tasks/:id` |
| Accept Task Assignment | `app/(app)/tasks/[id]/page.tsx` | `POST` | `/api/tasks/:id/accept` |
| Decline Task Assignment | `app/(app)/tasks/[id]/page.tsx` | `POST` | `/api/tasks/:id/decline` |
| Change Task Status Dropdown | `app/(app)/tasks/[id]/page.tsx` | `PATCH` | `/api/tasks/:id/status` |
| Respond to Request | `app/(app)/requests/page.tsx` | `PATCH` | `/api/requests/:id` |
| Send Chat Message | `app/(app)/chat/page.tsx` & `ChatPanel.tsx` | `POST` / `WS` | `/api/chat/channels/:id/messages` |
| Update User Profile | `app/(app)/profile/page.tsx` | `PATCH` | `/api/users/:id` |
| Click Notification | `components/shared/NotificationBell.tsx` | `PATCH` | `/api/notifications/:id/read` |
| Click Mark All Read | `app/(app)/notifications/page.tsx` | `POST` | `/api/notifications/read-all` |
| Toggle User Admin Role | `app/(app)/admin/page.tsx` | `PATCH` | `/api/admin/users/:id/role` |
| Admin Delete Project/Task | `app/(app)/admin/page.tsx` | `DELETE` | `/api/admin/projects/:id` or `/tasks/:id` |

---

## Step 5 — Problems & Deficiencies Identified in the Frontend

1. **Static Mock Data & Absence of Real API Service Integration**:
   - The entire frontend relies on fixed objects and array helpers inside `lib/mock-data.ts`.
   - `CURRENT_USER_ID = 'u1'` is hardcoded across components, preventing real user switching or authentication sessions.
   - All forms use `setTimeout()` mock promises without handling real network exceptions, HTTP status codes, or validation error responses from a server.
2. **Client-Side Security Vulnerabilities**:
   - `LoginPage` grants admin dashboard access based on `username === 'admin'`, which can be trivially manipulated in the browser console.
   - Admin route protection in `app/(app)/admin/page.tsx` relies strictly on client-side state checks (`currentUser?.role !== 'admin'`), exposing frontend bundle routes.
3. **Data Model Mismatches & Dual-Source Truth**:
   - **Task Assignment Dual State**: `Task` objects maintain an `assignmentStatus` property ('pending' | 'accepted' | 'declined'), while `Request` objects simultaneously track `type = 'task_assignment'` with `status`. Without a unified backend service, accepting a request in the Requests page will desynchronize the Task details view.
   - **Chat Channel Identifiers**: `ChatPage` formats DM channels as `dm-${userId}` or `${projectId}-group`, while `ChatPanel` formats DMs as `${projectId}-${userId}`. Channel naming conventions must be standardized in the backend database.
4. **Hardcoded Date Limits & Chart Data**:
   - `POINT_HISTORY` and `ADMIN_STATS` hardcode static month strings ('Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'). Dynamic backend query logic is required to aggregate metrics by rolling months or real timestamps.
5. **Missing File/Avatar Upload Handling**:
   - The frontend accepts avatar URLs (`avatarUrl`), but provides no multipart file upload form or file storage handling for user avatars or task attachments.

---

## Step 6 — Proposed Backend Architecture

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts         # MySQL connection pool / ORM client setup
│   │   └── env.ts              # Environment variable validation & typing
│   ├── controllers/
│   │   ├── auth.controller.ts  # Auth route handlers (register, login, me, reset)
│   │   ├── project.controller.ts # Project CRUD & member management handlers
│   │   ├── task.controller.ts   # Task CRUD, assignment & status handlers
│   │   ├── request.controller.ts# Join & assignment request handlers
│   │   ├── chat.controller.ts   # Channel & message handlers
│   │   ├── user.controller.ts   # Profile & leaderboard handlers
│   │   ├── notification.controller.ts # User notification handlers
│   │   └── admin.controller.ts  # Admin statistics & management handlers
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT verification middleware
│   │   ├── role.middleware.ts  # Admin & project leader RBAC checks
│   │   ├── error.middleware.ts # Global error handling middleware
│   │   └── rate-limiter.ts     # Request rate limiting
│   ├── models/                 # Database access layer / repositories
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── project.routes.ts
│   │   ├── task.routes.ts
│   │   ├── request.routes.ts
│   │   ├── chat.routes.ts
│   │   ├── user.routes.ts
│   │   ├── notification.routes.ts
│   │   └── admin.routes.ts
│   ├── services/
│   │   ├── auth.service.ts     # Password hashing & token generation
│   │   ├── gamification.service.ts # Points & penalty rules calculation
│   │   ├── notification.service.ts # Automatic notification dispatcher
│   │   └── chat.service.ts     # Real-time messaging hub (WebSocket/SSE)
│   ├── validators/             # Request payload schemas (Zod)
│   ├── utils/                  # App logger, custom HTTP error classes
│   └── app.ts                  # Express server initialization
├── tests/                      # Unit & integration test suites
├── .env.example                # Sample configuration file
├── package.json
└── README.md
```

---

## Step 7 — Database Recommendation & MySQL DDL Schema

### Database Recommendation: **MySQL 8.0+**
MySQL is recommended for Smart Task Organizer because the domain requires strong ACID transaction support for gamification point adjustments, cascading deletes across projects, tasks, and requests, strict relational foreign key constraints, and standard indexed SQL queries for analytical dashboards and leaderboards.

### Complete Executable MySQL DDL Script:

```sql
CREATE DATABASE IF NOT EXISTS smart_task_organizer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_task_organizer;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
  avatar_url VARCHAR(500) NULL,
  total_points INT NOT NULL DEFAULT 0,
  total_penalty INT NOT NULL DEFAULT 0,
  is_online BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_username (username),
  INDEX idx_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_points (total_points DESC)
) ENGINE=InnoDB;

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status ENUM('Not Started', 'In Progress', 'Completed', 'Overdue') NOT NULL DEFAULT 'Not Started',
  deadline DATE NOT NULL,
  leader_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_projects_leader (leader_id),
  INDEX idx_projects_status (status),
  INDEX idx_projects_deadline (deadline)
) ENGINE=InnoDB;

-- 3. PROJECT MEMBERS TABLE
CREATE TABLE IF NOT EXISTS project_members (
  id VARCHAR(36) PRIMARY KEY,
  project_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('leader', 'member') NOT NULL DEFAULT 'member',
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_project_user (project_id, user_id),
  INDEX idx_members_project (project_id),
  INDEX idx_members_user (user_id)
) ENGINE=InnoDB;

-- 4. TASKS TABLE
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(36) PRIMARY KEY,
  project_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status ENUM('To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue') NOT NULL DEFAULT 'To Do',
  deadline DATE NOT NULL,
  assignee_id VARCHAR(36) NULL,
  created_by VARCHAR(36) NOT NULL,
  points INT NOT NULL DEFAULT 10,
  penalty INT NOT NULL DEFAULT 5,
  assignment_status ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'accepted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_tasks_project (project_id),
  INDEX idx_tasks_assignee (assignee_id),
  INDEX idx_tasks_status (status),
  INDEX idx_tasks_deadline (deadline)
) ENGINE=InnoDB;

-- 5. REQUESTS TABLE
CREATE TABLE IF NOT EXISTS requests (
  id VARCHAR(36) PRIMARY KEY,
  type ENUM('project_join', 'task_assignment') NOT NULL,
  status ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
  from_user_id VARCHAR(36) NOT NULL,
  to_user_id VARCHAR(36) NOT NULL,
  project_id VARCHAR(36) NULL,
  task_id VARCHAR(36) NULL,
  message TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  INDEX idx_requests_to_user (to_user_id),
  INDEX idx_requests_from_user (from_user_id),
  INDEX idx_requests_status (status)
) ENGINE=InnoDB;

-- 6. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  type ENUM('task', 'project', 'request', 'deadline', 'admin', 'points') NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  link_to VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_unread (user_id, is_read)
) ENGINE=InnoDB;

-- 7. CHAT CHANNELS TABLE
CREATE TABLE IF NOT EXISTS chat_channels (
  id VARCHAR(36) PRIMARY KEY,
  type ENUM('group', 'dm') NOT NULL,
  project_id VARCHAR(36) NULL,
  user1_id VARCHAR(36) NULL,
  user2_id VARCHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_channels_project (project_id),
  INDEX idx_channels_dm (user1_id, user2_id)
) ENGINE=InnoDB;

-- 8. CHAT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS chat_messages (
  id VARCHAR(36) PRIMARY KEY,
  channel_id VARCHAR(36) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  body TEXT NOT NULL,
  status ENUM('sent', 'pending', 'failed') NOT NULL DEFAULT 'sent',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (channel_id) REFERENCES chat_channels(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_messages_channel (channel_id, created_at DESC)
) ENGINE=InnoDB;

-- 9. POINT HISTORIES TABLE
CREATE TABLE IF NOT EXISTS point_histories (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  task_id VARCHAR(36) NULL,
  points INT NOT NULL DEFAULT 0,
  penalty INT NOT NULL DEFAULT 0,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  INDEX idx_point_history_user (user_id, created_at)
) ENGINE=InnoDB;

-- 10. PASSWORD RESETS TABLE
CREATE TABLE IF NOT EXISTS password_resets (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_resets_token (token)
) ENGINE=InnoDB;
```

---

## Step 8 — Security Requirements & Constraints

1. **Password Security**:
   - Passwords must be hashed using `bcrypt` (10+ rounds) or `argon2id` prior to storage. Plaintext passwords must never be logged or persisted.
2. **Authentication & Session Safety**:
   - Access tokens issued as JWT signed with `HS256`/`RS256` key and stored in `HTTP-Only`, `Secure`, `SameSite=Lax` cookies to prevent XSS credential theft.
3. **Authorization & RBAC Enforcement**:
   - Server-side middleware verifies roles (`admin` vs `member`) and resource ownership (e.g. project leader status) on every API request.
4. **Input Validation & SQL Injection Prevention**:
   - All client request bodies, query strings, and path parameters validated via `Zod` schemas.
   - All database queries parameterized or managed via ORM (Prisma / TypeORM / Kysely) to eliminate SQL injection vectors.
5. **CORS & Rate Limiting**:
   - Strict CORS configuration allowing requests only from authorized frontend origins.
   - Rate limiting applied to sensitive auth endpoints (`/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`) using `express-rate-limit` (e.g., 5 attempts per 15 minutes).
6. **Environment & Secret Protection**:
   - Environment variables loaded securely from `.env`. Zero committed credentials or API keys in source control.

---

## Step 9 — Proposed Phased Backend Implementation Plan

- **Phase 1: Complete Analysis & Architecture Specification** *(Current Step — Complete)*
- **Phase 2: Database Initialization & Server Boilerplate**:
  - Set up Express + TypeScript project structure (`backend/`).
  - Execute MySQL DDL migration script.
  - Implement environment configuration, logging, and global error handling middleware.
- **Phase 3: Authentication & User Profile APIs**:
  - Implement `/api/auth` (Registration, Login, Logout, Session check, Password Reset).
  - Implement JWT authentication & role-based middleware.
  - Build Profile & Leaderboard endpoints (`/api/users`).
- **Phase 4: Project Management APIs**:
  - Implement Project CRUD (`/api/projects`).
  - Implement project member management & join request handling.
- **Phase 5: Task Management & Gamification Engine**:
  - Implement Task CRUD (`/api/tasks`).
  - Build automated points calculation & penalty distribution system upon task completion/overdue events.
- **Phase 6: Request Lifecycle & Notification Service**:
  - Implement Request processing APIs (`/api/requests`).
  - Build automatic Notification creation triggers upon task assignment, project join, and point rewards.
- **Phase 7: Real-Time Chat System**:
  - Implement Channels & Message persistence APIs (`/api/chat`).
  - Integrate WebSocket / Socket.io server for real-time messaging push.
- **Phase 8: Admin Dashboard & Analytics APIs**:
  - Build Executive statistics aggregation queries (`/api/admin/stats`).
  - Build administrative user role toggling & CASCADE resource deletion handlers.
- **Phase 9: Frontend API Client Integration**:
  - Replace mock data calls in Next.js frontend with real API service calls (`lib/services/api.ts`).
  - Connect user authentication state provider / React Context.
- **Phase 10: End-to-End Verification & Testing**:
  - Run integration tests, verify security boundaries, test error handling and edge cases.
