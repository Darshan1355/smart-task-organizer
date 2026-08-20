# Smart Task Organizer (STO) — Full-Stack Web Application

Smart Task Organizer (STO) is a production-grade task and project management platform built with a **Next.js 16** frontend and a **Python Flask + MySQL** REST API backend.

---

## 🏗️ Architecture Overview

```
Next.js Frontend (React / TypeScript / Tailwind CSS)
       │
       │ HTTP REST API (JWT Bearer Auth)
       ▼
Flask Backend (Python / Modular Blueprints)
       │
       │ SQLAlchemy ORM (PyMySQL Driver)
       ▼
MySQL Database (`smart_task_organizer`)
```

---

## 🚀 Key Features

- **Authentication & Security**: JWT Bearer token authentication, Werkzeug `pbkdf2:sha256` password hashing, server-side RBAC (`admin`, `leader`, `member`), IDOR protection on projects/tasks/chats, rate limiting (`Flask-Limiter`), and HTTP security response headers.
- **Project Management**: Create projects, view progress metrics, extend deadlines, manage project members, process join requests.
- **Task Workflow**: Task status state machine (`To Do` -> `In Progress` -> `Submitted` -> `Completed`), points & penalties gamification, task acceptance/declining.
- **Real-Time Collaboration**: Group project channels, direct messaging, notification feeds.
- **Admin Controls**: Executive analytics dashboard, global user role toggle (`admin` <-> `member`), system-wide project and task management.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16.2.6 (Turbopack), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts, Sonner toasts.
- **Backend**: Python 3.13, Flask 3.1, Flask-SQLAlchemy 3.1, Flask-JWT-Extended, Flask-CORS, Flask-Limiter, Gunicorn.
- **Database**: MySQL 8.0 / PyMySQL.

---

## 💻 Local Development Setup

### Prerequisites
- Node.js >= 18.x
- Python >= 3.10
- MySQL Server 8.0+

### 1. Database Setup
Create MySQL database:
```sql
CREATE DATABASE smart_task_organizer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` with your MySQL credentials:
```env
FLASK_ENV=development
SECRET_KEY=dev-secret-key-smart-task-organizer-production-grade-256-bit-key
JWT_SECRET_KEY=dev-jwt-secret-key-smart-task-organizer-production-grade-256-bit-key
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=smart_task_organizer
MYSQL_USER=root
MYSQL_PASSWORD=your_password
FRONTEND_URL=http://localhost:3000
```

Start Flask backend:
```bash
python run.py
```
Backend will run at `http://localhost:5000`.

### 3. Frontend Setup
```bash
# In project root
cp .env.example .env.local
npm install
npm run dev
```
Frontend will run at `http://localhost:3000`.

---

## 🧪 Running Automated Tests

Run backend unit, security, and E2E workflow test suite:
```bash
cd backend
venv\Scripts\pytest
```

Run frontend build & lint verification:
```bash
npm run lint
npm run build
```

---

## 🌐 Deployment & Free-Tier Options

Detailed deployment procedures and free-tier provider analyses are documented in [`DEPLOYMENT.md`](file:///g:/G_backup/sto/DEPLOYMENT.md) and [`PHASE_8_DEPLOYMENT_REPORT.md`](file:///g:/G_backup/sto/PHASE_8_DEPLOYMENT_REPORT.md).
