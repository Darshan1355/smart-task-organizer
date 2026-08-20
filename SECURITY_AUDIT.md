# Security Audit Matrix (`SECURITY_AUDIT.md`)

This document provides a comprehensive security audit of all 33 REST API endpoints in the **Smart Task Organizer (STO)** backend across 6 security categories:
1. **Endpoint & HTTP Method**
2. **Authentication Status**
3. **Authorization Rule**
4. **Input Validation**
5. **Data Exposure Filtering**
6. **Overall Security Status**

---

## Complete API Security Audit Matrix

| Endpoint | Method | Authentication | Authorization Rule | Input Validation | Data Exposure Filtering | Security Status |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| `/api/auth/register` | `POST` | Public | Unauthenticated Rate-Limited (10/min) | Name required, Email format regex, Username (alphanumeric max 20), Password strength (6+ chars, upper, lower, symbol) | Password hashed (`pbkdf2:sha256`), password_hash omitted from JSON response | `HARDENED` |
| `/api/auth/login` | `POST` | Public | Unauthenticated Rate-Limited (10/min) | Username & Password required | Password hashed, failed login details masked ("Invalid username or password") | `HARDENED` |
| `/api/auth/logout` | `POST` | Protected | Active JWT Session | Token identity verified | Stateless JWT token invalidation logged | `HARDENED` |
| `/api/auth/me` | `GET` | Protected | Active JWT Session | Bearer token validation | Returns private email only to authenticated owner | `HARDENED` |
| `/api/auth/forgot-password` | `POST` | Public | Unauthenticated Rate-Limited (5/min) | Username or email required | Generic response ("If account exists..."), reset_token hidden in production | `HARDENED` |
| `/api/auth/reset-password` | `POST` | Public | Valid Reset Token | Token and new password strength validation | Password re-hashed (`pbkdf2:sha256`), token invalidated after single use | `HARDENED` |
| `/api/dashboard/summary` | `GET` | Protected | Active JWT Session | Query sanitized | Scope limited strictly to authenticated user's tasks/projects | `HARDENED` |
| `/api/projects` | `GET` | Protected | Active JWT Session | Search string & tab enum (`all`, `mine`, `joined`) | Returns only projects where user is leader or member | `HARDENED` |
| `/api/projects` | `POST` | Protected | Active JWT Session | Title required, Deadline date format (`YYYY-MM-DD`) & future date check | User set as `leader`, password/sensitive metadata excluded | `HARDENED` |
| `/api/projects/:id` | `GET` | Protected | Project Member / Leader / Admin | UUID validation | **IDOR Hardened**: Non-members receive `403 Forbidden`; pending requests hidden from non-leaders | `HARDENED` |
| `/api/projects/:id/deadline` | `PATCH` | Protected | Project Leader / Admin | Date format (`YYYY-MM-DD`) & future date check | Enforced via `@require_project_leader` middleware | `HARDENED` |
| `/api/projects/:id/members/:userId` | `DELETE` | Protected | Project Leader / Admin | UUID validation | Enforced via `@require_project_leader` middleware | `HARDENED` |
| `/api/projects/:id/join-request` | `POST` | Protected | Non-Member Authenticated User | Optional message string sanitization | Prevents duplicate requests or re-joining active projects | `HARDENED` |
| `/api/tasks` | `GET` | Protected | Active JWT Session | Status enum & search string | Returns only tasks assigned to or created by authenticated user | `HARDENED` |
| `/api/projects/:id/tasks` | `POST` | Protected | Project Member / Leader / Admin | Title required, Points (1-100), Penalty (0-50), Deadline <= Project Deadline | Enforced via `require_project_member` and project deadline check | `HARDENED` |
| `/api/tasks/:id` | `GET` | Protected | Task Assignee / Creator / Project Member / Admin | UUID validation | **IDOR Hardened**: Users outside the project receive `403 Forbidden` | `HARDENED` |
| `/api/tasks/:id/status` | `PATCH` | Protected | Task Assignee / Project Leader / Admin | Status enum (`To Do`, `In Progress`, `Submitted`, `Completed`) | Enforced server-side status transition & gamification calculation | `HARDENED` |
| `/api/tasks/:id/accept` | `POST` | Protected | Assigned Task User | Task assignment ID check | Only designated assignee can accept assignment | `HARDENED` |
| `/api/tasks/:id/decline` | `POST` | Protected | Assigned Task User | Task assignment ID check | Only designated assignee can decline assignment | `HARDENED` |
| `/api/requests` | `GET` | Protected | Active JWT Session | Tab enum (`incoming`, `outgoing`) | Scope limited to user's incoming/outgoing requests | `HARDENED` |
| `/api/requests/:id` | `PATCH` | Protected | Request Recipient / Leader | Action enum (`accept`, `decline`) | Enforced recipient validation, leader permission checks | `HARDENED` |
| `/api/notifications` | `GET` | Protected | Active JWT Session | Integer limit parameter | Returns only notifications belonging to authenticated user | `HARDENED` |
| `/api/notifications/:id/read` | `PATCH` | Protected | Notification Owner | UUID validation | Scope limited to user's notification | `HARDENED` |
| `/api/notifications/read-all` | `POST` | Protected | Active JWT Session | Bearer token validation | Scope limited to user's notifications | `HARDENED` |
| `/api/chat/channels` | `GET` | Protected | Active JWT Session | Bearer token validation | Returns only group/DM channels user participates in | `HARDENED` |
| `/api/chat/channels/:id/messages` | `GET` | Protected | Channel Participant / Project Member / Admin | Integer limit parameter | **IDOR Hardened**: Non-participants receive `403 Forbidden` | `HARDENED` |
| `/api/chat/channels/:id/messages` | `POST` | Protected | Channel Participant / Project Member / Admin | Message body non-empty string | **IDOR Hardened**: Non-participants receive `403 Forbidden` | `HARDENED` |
| `/api/users/:id` | `GET` | Protected | Active JWT Session | UUID validation | Returns public profile data; private email omitted unless self/admin | `HARDENED` |
| `/api/users/:id` | `PATCH` | Protected | Account Owner / Admin | Name, Username, Email format validation | Enforced `current_user.id == id or admin` authorization check | `HARDENED` |
| `/api/users/leaderboard` | `GET` | Protected | Active JWT Session | Query sanitized | Returns ordered public gamification statistics | `HARDENED` |
| `/api/admin/stats` | `GET` | Protected | Administrator Only (`role == 'admin'`) | Bearer token validation | Enforced via `@require_admin` decorator | `HARDENED` |
| `/api/admin/users/:id/role` | `PATCH` | Protected | Administrator Only (`role == 'admin'`) | Role enum (`admin`, `member`) | Enforced via `@require_admin` decorator | `HARDENED` |
| `/api/admin/projects/:id` | `DELETE` | Protected | Administrator Only (`role == 'admin'`) | UUID validation | Enforced via `@require_admin` decorator | `HARDENED` |
| `/api/admin/tasks/:id` | `DELETE` | Protected | Administrator Only (`role == 'admin'`) | UUID validation | Enforced via `@require_admin` decorator | `HARDENED` |

---

## Core Security Features Implemented

1. **Password Protection**: Passwords hashed using Werkzeug `pbkdf2:sha256` with strong password validation (min 6 chars, uppercase, lowercase, symbol). Plaintext passwords and `password_hash` strings are strictly excluded from JSON responses, logs, browser storage, and URL query strings.
2. **IDOR & Access Control**: Server-side authorization checks prevent unauthorized object access (`/api/projects/:id`, `/api/tasks/:id`, `/api/chat/channels/:id/messages`).
3. **Role-Based Authorization (RBAC)**: Critical system administration functions are guarded by `@require_admin` middleware.
4. **Rate Limiting**: Sensitive endpoints (`/login`, `/register`, `/forgot-password`) protected via `Flask-Limiter` to mitigate brute-force attacks.
5. **Security Headers**: Standard HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`) added to all responses.
6. **SQL Injection Safety**: All database operations execute through parameterized SQLAlchemy ORM queries.
