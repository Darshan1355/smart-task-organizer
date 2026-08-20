# Smart Task Organizer — API Documentation

Base URL: `http://localhost:5000/api`

All JSON responses follow a standardized payload structure:

**Success Response Format**:
```json
{
  "success": true,
  "message": "Operation description",
  "data": { ... }
}
```

**Error Response Format**:
```json
{
  "success": false,
  "message": "Error message explanation",
  "errors": {
    "field_name": "Field validation failure details"
  }
}
```

---

## Authentication Endpoints (`/api/auth`)

### 1. Register User
- **Method**: `POST`
- **URL**: `/api/auth/register`
- **Auth Required**: No
- **Request Body**:
```json
{
  "name": "Alex Rivera",
  "username": "alexr",
  "password": "Password123!",
  "email": "alex@example.com"
}
```
- **Response** (`201 Created`):
```json
{
  "success": true,
  "message": "Account created successfully!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "u1-uuid",
      "name": "Alex Rivera",
      "username": "alexr",
      "email": "alex@example.com",
      "role": "member",
      "totalPoints": 0,
      "totalPenalty": 0,
      "isOnline": true
    }
  }
}
```

### 2. Login User
- **Method**: `POST`
- **URL**: `/api/auth/login`
- **Auth Required**: No
- **Request Body**:
```json
{
  "username": "alexr",
  "password": "Password123!"
}
```
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Sign in successful!",
  "data": {
    "token": "eyJhbGciOiJIUzI1...",
    "user": {
      "id": "u1-uuid",
      "name": "Alex Rivera",
      "username": "alexr",
      "role": "member",
      "totalPoints": 340,
      "totalPenalty": 20
    }
  }
}
```

### 3. Logout User
- **Method**: `POST`
- **URL**: `/api/auth/logout`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

### 4. Fetch Current Session User
- **Method**: `GET`
- **URL**: `/api/auth/me`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "u1-uuid",
      "name": "Alex Rivera",
      "username": "alexr",
      "email": "alex@example.com",
      "role": "admin"
    }
  }
}
```

### 5. Request Password Reset Link
- **Method**: `POST`
- **URL**: `/api/auth/forgot-password`
- **Auth Required**: No
- **Request Body**:
```json
{
  "identifier": "alexr"
}
```
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "If an account with that identifier exists, a password reset link has been sent."
}
```

---

## Dashboard Endpoints (`/api/dashboard`)

### 1. Get Dashboard Summary
- **Method**: `GET`
- **URL**: `/api/dashboard/summary`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "projects": [ ... ],
    "tasks": [ ... ],
    "upcomingDeadlines": [ ... ],
    "recentNotifications": [ ... ],
    "pointHistory": [ ... ]
  }
}
```

---

## Projects Endpoints (`/api/projects`)

### 1. List Projects
- **Method**: `GET`
- **URL**: `/api/projects?search=Redesign&tab=all|leading|member`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "data": [
    {
      "id": "p1-uuid",
      "title": "Website Redesign",
      "description": "Complete overhaul of the company website",
      "status": "In Progress",
      "deadline": "2026-09-15",
      "leaderId": "u1-uuid",
      "members": [ ... ],
      "taskCount": 8,
      "completedTasks": 3
    }
  ]
}
```

### 2. Create Project
- **Method**: `POST`
- **URL**: `/api/projects`
- **Auth Required**: Yes (`Authorization: Bearer <token>`)
- **Request Body**:
```json
{
  "title": "Mobile App MVP",
  "description": "Build iOS & Android app MVP",
  "deadline": "2026-10-31"
}
```
- **Response** (`201 Created`):
```json
{
  "success": true,
  "message": "Project \"Mobile App MVP\" created successfully!",
  "data": { "id": "p2-uuid", "title": "Mobile App MVP", ... }
}
```

### 3. Extend Project Deadline
- **Method**: `PATCH`
- **URL**: `/api/projects/:id/deadline`
- **Auth Required**: Yes (Project Leader)
- **Request Body**:
```json
{
  "newDeadline": "2026-11-15"
}
```
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Deadline extended successfully. Project members have been notified."
}
```

### 4. Remove Project Member
- **Method**: `DELETE`
- **URL**: `/api/projects/:id/members/:userId`
- **Auth Required**: Yes (Project Leader)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Member removed from project."
}
```

### 5. Submit Join Request
- **Method**: `POST`
- **URL**: `/api/projects/:id/join-request`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "message": "I would love to contribute to this project!"
}
```
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Join request sent successfully!"
}
```

---

## Tasks Endpoints (`/api/tasks` & `/api/projects/:id/tasks`)

### 1. Create Task Under Project
- **Method**: `POST`
- **URL**: `/api/projects/:id/tasks`
- **Auth Required**: Yes (Project Leader / Member)
- **Request Body**:
```json
{
  "title": "Design Homepage Hero",
  "description": "Figma mockups for hero section",
  "deadline": "2026-09-01",
  "assigneeId": "u2-uuid",
  "points": 30,
  "penalty": 10
}
```
- **Response** (`201 Created`):
```json
{
  "success": true,
  "message": "Task created successfully!",
  "data": { "id": "t1-uuid", "title": "Design Homepage Hero", ... }
}
```

### 2. Update Task Status
- **Method**: `PATCH`
- **URL**: `/api/tasks/:id/status`
- **Auth Required**: Yes (Assignee / Leader)
- **Request Body**:
```json
{
  "status": "Completed"
}
```
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Status updated to \"Completed\".",
  "pointsEarned": 30,
  "penaltyApplied": 0,
  "data": { ... }
}
```

### 3. Accept / Decline Task Assignment
- **Method**: `POST`
- **URL**: `/api/tasks/:id/accept` or `/api/tasks/:id/decline`
- **Auth Required**: Yes (Assignee)
- **Response** (`200 OK`):
```json
{
  "success": true,
  "message": "Task accepted!"
}
```

---

## Requests Endpoints (`/api/requests`)

### 1. List Requests
- **Method**: `GET`
- **URL**: `/api/requests?tab=incoming|outgoing`
- **Auth Required**: Yes

### 2. Respond to Request
- **Method**: `PATCH`
- **URL**: `/api/requests/:id`
- **Request Body**: `{ "action": "accept" }` or `{ "action": "decline" }`

---

## Notifications Endpoints (`/api/notifications`)

### 1. List Notifications
- **Method**: `GET`
- **URL**: `/api/notifications?limit=20`

### 2. Mark Notification Read / Mark All Read
- **Method**: `PATCH` `/api/notifications/:id/read` or `POST` `/api/notifications/read-all`

---

## Admin Endpoints (`/api/admin`)

### 1. Get System Stats
- **Method**: `GET`
- **URL**: `/api/admin/stats`
- **Auth Required**: Yes (Admin only)

### 2. Toggle User Role
- **Method**: `PATCH`
- **URL**: `/api/admin/users/:id/role`
- **Request Body**: `{ "role": "admin" }` or `{ "role": "member" }`

### 3. Delete Project / Task
- **Method**: `DELETE`
- **URL**: `/api/admin/projects/:id` or `/api/admin/tasks/:id`
