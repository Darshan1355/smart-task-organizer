# Deployment Guide — Smart Task Organizer (STO)

This guide documents the architecture, configuration parameters, and provider analysis for deploying the Smart Task Organizer application.

---

## 🏛️ Deployment Architecture

```
GitHub Repository (Private or Public)
  ├── Next.js Frontend  ──► Vercel / Netlify (Hobby Free Tier — $0/mo)
  └── Flask Backend     ──► Render / Koyeb (Free Tier — $0/mo)
        └── MySQL DB    ──► Remote MySQL Server / HeatWave Free Tier / TiDB Serverless ($0/mo)
```

---

## 🔑 Required Environment Variables

### 1. Frontend Environment Variables (`.env.local`)
- `NEXT_PUBLIC_API_URL`: The HTTPS URL of the deployed Flask backend (e.g. `https://sto-backend.onrender.com/api`).

### 2. Backend Environment Variables (`.env`)
- `FLASK_ENV`: Set to `production`.
- `SECRET_KEY`: 256-bit cryptographically strong secret string.
- `JWT_SECRET_KEY`: 256-bit cryptographically strong JWT signing key.
- `MYSQL_HOST`: Deployed MySQL database hostname.
- `MYSQL_PORT`: Deployed MySQL database port (e.g. `3306`).
- `MYSQL_USER`: MySQL database user.
- `MYSQL_PASSWORD`: MySQL database password.
- `MYSQL_DATABASE`: MySQL database name (`smart_task_organizer`).
- `FRONTEND_URL`: The HTTPS URL of the deployed Next.js frontend (e.g. `https://sto.vercel.app`).

---

## 📦 Production Startup Commands

### Backend (WSGI Server)
```bash
gunicorn --bind 0.0.0.0:5000 --workers 4 run:app
```

### Database Migration
```bash
flask db upgrade
```

---

## 🔍 Free-Tier Hosting Audit

| Component | Target Provider | Free Tier Availability | Requirements / Notes |
| :--- | :--- | :---: | :--- |
| **Frontend** | Vercel | **Genuinely Free ($0/mo)** | Next.js native host, automatic GitHub CI/CD, free SSL. |
| **Backend** | Render | **Genuinely Free ($0/mo)** | Python/Gunicorn supported, 512MB RAM, automatic SSL. Spins down on inactivity. |
| **Database** | Remote MySQL Server | **Requires Verification** | PlanetScale discontinued free tier ($39/mo minimum). Railway discontinued free credits. MySQL HeatWave / TiDB Serverless / Remote MySQL require account verification or user-approved credentials. |

---

## ⚠️ Important Deployment Rules

1. Never commit `.env` files or raw database passwords to Git repositories.
2. Keep `.env.example` updated with variable names.
3. Ensure CORS (`FRONTEND_URL`) strictly matches the deployed frontend domain in production.
