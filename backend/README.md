# Smart Task Organizer — Production Flask + MySQL Backend

This is the production-ready modular Flask backend for the **Smart Task Organizer (STO)** Next.js application.

---

## 1. Technology Stack

- **Framework**: Python 3.13+, Flask 3.1+
- **Database**: MySQL 8.0+
- **ORM & DB Toolkit**: Flask-SQLAlchemy 3.1+, SQLAlchemy 2.0+
- **Database Migrations**: Flask-Migrate 4.1+ (Alembic)
- **Authentication**: Flask-JWT-Extended (JWT Bearer Token / HTTP-only Cookies)
- **Password Hashing**: Werkzeug Security (`bcrypt` / PBKDF2)
- **CORS**: Flask-CORS 6.0+
- **Configuration**: python-dotenv
- **Testing**: Pytest, pytest-flask

---

## 2. Directory Architecture

```
backend/
├── app/
│   ├── __init__.py          # Flask Application Factory (create_app)
│   ├── config.py            # Development, Testing, and Production Config
│   ├── extensions.py        # SQLAlchemy, Migrate, CORS, JWT instances
│   ├── models/              # SQLAlchemy Database Models (User, Project, Task, etc.)
│   ├── validators/          # Input Validation layer
│   ├── services/            # Core Business Logic & Gamification Engine
│   ├── controllers/         # HTTP Route Handlers & Controller logic
│   ├── routes/              # Flask Blueprints (/api/auth, /api/projects, etc.)
│   ├── middleware/          # JWT Auth & Role Authorization Decorators
│   └── utils/               # Standard Response Helpers & Utilities
├── tests/                   # Pytest Test Suites
├── .env.example             # Environment Variable Template
├── .env                     # Local Environment File (Ignored by Git)
├── .gitignore
├── requirements.txt         # Dependency Manifest
├── pytest.ini               # Pytest Configuration
├── run.py                   # Server Launch Entrypoint
├── API_DOCUMENTATION.md     # Full REST API Contract Documentation
└── README.md
```

---

## 3. Prerequisites & Setup

### Prerequisites
- **Python**: 3.10 or higher (Tested on Python 3.13.2)
- **MySQL Server**: 8.0+ running on `localhost:3306` (or remote host)

---

## 4. Virtual Environment & Dependency Installation

### Step 1: Create Virtual Environment
```bash
cd backend
python -m venv venv
```

### Step 2: Activate Virtual Environment
- **Windows (PowerShell)**:
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Linux / macOS**:
  ```bash
  source venv/bin/activate
  ```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

---

## 5. Environment Variables Configuration

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configure `.env` with your MySQL credentials:
```env
FLASK_ENV=development
FLASK_APP=run.py
SECRET_KEY=your_super_secret_key_here
JWT_SECRET_KEY=your_jwt_secret_key_here

# MySQL Configuration
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DATABASE=smart_task_organizer
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password

# Allowed Next.js Frontend Origin
FRONTEND_URL=http://localhost:3000
```

---

## 6. MySQL Database Creation

Log in to your MySQL server and create the database:

```sql
CREATE DATABASE IF NOT EXISTS smart_task_organizer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 7. Database Migrations (Flask-Migrate)

Initialize and run database migrations:

### Initialize Migrations Repository:
```bash
flask db init
```

### Generate Migration Script:
```bash
flask db migrate -m "Initial schema setup"
```

### Apply Migration to MySQL:
```bash
flask db upgrade
```

### Rollback Migration:
```bash
flask db downgrade
```

---

## 8. Running the Backend Server Locally

Run the development server:

```bash
python run.py
```

The backend server will start at `http://localhost:5000`.
Verify status at `http://localhost:5000/health`.

---

## 9. Running Tests

Run the Pytest test suite:

```bash
pytest
```

Tests run automatically against an isolated in-memory testing database.

---

## 10. Connecting Next.js Frontend

To connect your Next.js frontend to this backend:

1. Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in your Next.js `.env.local`.
2. Include the JWT token in request headers:
   ```ts
   headers: {
     'Authorization': `Bearer ${token}`,
     'Content-Type': 'application/json'
   }
   ```

---

## 11. Security Notes

- Passwords are strictly hashed using `bcrypt`/PBKDF2 via `werkzeug.security`. Plaintext passwords are never stored or logged.
- Auth endpoints are protected with JWT signatures (`Flask-JWT-Extended`).
- Admin endpoints require `@require_admin` decorator validation.
- CORS is restricted to `FRONTEND_URL` in production environments.
