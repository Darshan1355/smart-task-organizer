# Next.js Frontend — Flask Backend Integration Guide

This document explains the integration architecture connecting the **Smart Task Organizer (STO)** Next.js frontend with the Python Flask + MySQL backend API.

---

## 1. Centralized API Architecture

The frontend communicates with the Flask backend through a centralized, typed API client. No Flask URLs are hardcoded in UI components.

```
React UI Component
   ↓
Service API Layer (lib/services/api.ts)
   ↓
Centralized API Client (lib/api-client.ts)
   ↓
NEXT_PUBLIC_API_URL (http://localhost:5000/api)
   ↓
Flask REST API Endpoints
   ↓
SQLAlchemy ORM → MySQL Database
```

---

## 2. Environment Configuration

Frontend environment variables are configured in `.env.local` (and templated in `.env.example`):

```env
# Next.js Frontend Environment Variables

# Centralized Flask Backend API Base URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

> **Security Note**: Never expose database secrets, passwords, or Flask JWT signing keys in `NEXT_PUBLIC_*` environment variables.

---

## 3. Reusable API Client (`lib/api-client.ts`)

The client provides standardized methods (`get`, `post`, `patch`, `delete`) and automatically attaches JWT authentication headers:

```ts
// Request Header Injection
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

If the server responds with `{ success: false, message: "...", errors: { ... } }` or an HTTP status error, an `ApiError` instance is thrown and captured by UI components to show friendly toasts/alerts.

---

## 4. Authentication Integration (`lib/auth-context.tsx`)

- **State Management**: React `AuthContext` provides `user`, `token`, `loading`, `login()`, `register()`, `logout()`, `refreshUser()`.
- **Token Storage**: JWT tokens returned upon login/registration are saved in `localStorage.setItem('auth_token', token)`.
- **Session Hydration**: On application load, `api.auth.getMe()` verifies the stored token and restores user state.
- **Route Protection**: `app/(app)/layout.tsx` checks authentication state and redirects unauthenticated users to `/login`.

---

## 5. API Endpoint Mapping Table

| Frontend Feature | API Endpoint | HTTP Method | Auth Required | Description |
| :--- | :--- | :---: | :---: | :--- |
| User Register | `/api/auth/register` | `POST` | No | Creates new member account and returns JWT token |
| User Login | `/api/auth/login` | `POST` | No | Authenticates user and returns JWT token |
| User Logout | `/api/auth/logout` | `POST` | Yes | Clears session token |
| Current Session | `/api/auth/me` | `GET` | Yes | Fetches current logged-in user profile |
| Forgot Password | `/api/auth/forgot-password` | `POST` | No | Requests password reset link |
| Dashboard Summary | `/api/dashboard/summary` | `GET` | Yes | Fetches user metrics, projects, tasks, deadlines |
| List Projects | `/api/projects` | `GET` | Yes | Fetches user's project list filtered by search/tab |
| Create Project | `/api/projects` | `POST` | Yes | Creates new project with user as leader |
| Project Details | `/api/projects/:id` | `GET` | Yes | Fetches project metadata, tasks, members, requests |
| Extend Deadline | `/api/projects/:id/deadline` | `PATCH` | Yes (Leader) | Updates project deadline and notifies members |
| Remove Member | `/api/projects/:id/members/:userId` | `DELETE` | Yes (Leader) | Removes member from project |
| Join Request | `/api/projects/:id/join-request` | `POST` | Yes | Submits join request to project leader |
| List Tasks | `/api/tasks` | `GET` | Yes | Fetches assigned tasks |
| Create Task | `/api/projects/:id/tasks` | `POST` | Yes | Creates task in project |
| Task Details | `/api/tasks/:id` | `GET` | Yes | Fetches task details and assignment status |
| Update Status | `/api/tasks/:id/status` | `PATCH` | Yes | Updates status (awards points / applies penalty) |
| Accept / Decline | `/api/tasks/:id/accept` | `POST` | Yes | Responds to task assignment request |
| List Requests | `/api/requests` | `GET` | Yes | Fetches incoming/outgoing requests |
| Respond Request | `/api/requests/:id` | `PATCH` | Yes | Accepts or declines request |
| Notifications | `/api/notifications` | `GET` | Yes | Fetches user notification feed |
| Mark Read | `/api/notifications/:id/read` | `PATCH` | Yes | Marks notification as read |
| Mark All Read | `/api/notifications/read-all` | `POST` | Yes | Marks all notifications as read |
| Chat Channels | `/api/chat/channels` | `GET` | Yes | Fetches user chat channels |
| Chat Messages | `/api/chat/channels/:id/messages` | `GET` | Yes | Fetches message history for channel |
| Send Message | `/api/chat/channels/:id/messages` | `POST` | Yes | Posts new chat message |
| User Profile | `/api/users/:id` | `GET` | Yes | Fetches profile and point history |
| Update Profile | `/api/users/:id` | `PATCH` | Yes | Updates name, username, email |
| Leaderboard | `/api/users/leaderboard` | `GET` | Yes | Fetches team leaderboard rankings |
| Admin Stats | `/api/admin/stats` | `GET` | Yes (Admin) | Executive system metrics |
| Toggle Role | `/api/admin/users/:id/role` | `PATCH` | Yes (Admin) | Toggles user between admin & member |
| Admin Delete | `/api/admin/projects/:id` | `DELETE` | Yes (Admin) | Admin deletes project or task |

---

## 6. Error Handling

Structured JSON errors returned by Flask are mapped directly to user-facing messages:
- **400 Bad Request**: Input validation message.
- **401 Unauthorized**: Redirects to `/login` and clears invalid tokens.
- **403 Forbidden**: Displays privilege warning (e.g. "Leader privileges required").
- **404 Not Found**: Shows 404 Empty State component.
- **422 Unprocessable Entity**: Form field validation error map.
- **Network Failure**: Friendly offline banner ("Unable to connect to the backend server. Please make sure Flask is running.").

---

## 7. Local Integration Testing Instructions

1. **Start MySQL Database**:
   Ensure MySQL is running on `localhost:3306` with database `smart_task_organizer`.

2. **Start Flask Backend Server**:
   ```bash
   cd backend
   .\venv\Scripts\Activate.ps1
   python run.py
   ```
   (Server runs at `http://localhost:5000`)

3. **Start Next.js Frontend Development Server**:
   ```bash
   cd g:\G_backup\sto
   npm run dev
   ```
   (Frontend runs at `http://localhost:3000`)

4. **Verify Complete Flow**:
   - Register a new user at `http://localhost:3000/signup`.
   - Sign in at `http://localhost:3000/login`.
   - Create a project and task, update task status to "Completed", and observe live point gains on the Dashboard and Profile pages.
