# SmartSpend – Personal Budget Management System

> **Take Control of Your Money, Track Every Expense.**

SmartSpend is a production-ready full-stack personal finance and budget management SaaS application built with **React, Tailwind CSS, Chart.js, Java 21, Spring Boot, Spring Security (JWT + BCrypt), Spring Data JPA, Hibernate, and MySQL 8.0**.

---

## Features

- **Secure Authentication & Account Management**: Registration, login (`Remember Me` support), stateless Bearer JWT authentication, BCrypt password hashing, profile/currency updates, password changes, and single-use SHA-256 token password reset with optional SMTP email delivery.
- **Executive Dashboard**: Real-time KPI cards (Total Income, Total Expenses, Remaining Balance, Savings & Savings Rate), month-over-month deltas, smart spending insights, Chart.js visualizations, recent transactions, budget progress, and savings goal progress.
- **Transaction Ledger**: Full CRUD, debounced search, category/type/date-range filters, server-side pagination, and formula-injection-safe **CSV Export**.
- **Budget Management**: Overall and category-wise monthly spending limits with live utilization percentages, `80%` warning and `100%` exceeded alerts (session-deduplicated), and remaining balance tracking.
- **Analytics & Monthly Reports**: Weekly, monthly, and yearly expense charts, category breakdown doughnut, highest spending category insights, and downloadable monthly CSV reports.
- **Savings Goals**: Target-based savings milestones, incremental contributions (`savedAmount <= targetAmount` enforced), completion status, and deadline tracking.
- **Emerald Green UI & Dark Mode**: Responsive desktop/tablet/mobile layout with class-based light/dark theme toggle.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, JavaScript, Vite, Tailwind CSS, React Router, Axios, Chart.js (`react-chartjs-2`), Lucide React |
| **Backend** | Java 21, Spring Boot 4, Spring Web MVC, Spring Security, Spring Data JPA, Hibernate, JJWT, Spring Mail, Maven |
| **Database** | MySQL 8.0 (production/local), H2 in MySQL compatibility mode (automated tests) |

---

## Screenshots

| View | Preview Placeholder |
| :--- | :--- |
| **Landing & Auth** | `![Landing Page](docs/screenshots/landing.png)` |
| **Dashboard (Light Mode)** | `![Dashboard Light](docs/screenshots/dashboard-light.png)` |
| **Dashboard (Dark Mode)** | `![Dashboard Dark](docs/screenshots/dashboard-dark.png)` |
| **Transactions & CSV** | `![Transactions](docs/screenshots/transactions.png)` |
| **Budgets & Alerts** | `![Budgets](docs/screenshots/budgets.png)` |
| **Analytics & Goals** | `![Analytics](docs/screenshots/analytics.png)` |

---

## Architecture Overview

```text
React SPA (Vite / Static Host)
   │  HTTPS JSON + Authorization: Bearer <JWT>
   ▼
Spring Security Filter Chain (JwtAuthenticationFilter -> BCrypt -> Stateless)
   │
   ▼
REST Controllers (/api/**)  ──►  GlobalExceptionHandler (400/401/403/404/405/409)
   │
   ▼
Service Layer (Business Logic, Aggregations, Insights, CSV Export, Mail Dispatch)
   │
   ▼
Spring Data JPA / Hibernate Repositories (User-Scoped Queries)
   │
   ▼
MySQL 8.0 (users, transactions, budgets, savings_goals, password_reset_tokens)
```

---

## Local Setup

### 1. MySQL 8.0 Setup
Create the `smartspend` database and an application user (or run [schema.sql](backend/src/main/resources/db/schema.sql)):
```sql
CREATE DATABASE IF NOT EXISTS smartspend CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'smartspend_app'@'localhost' IDENTIFIED BY 'replace_with_strong_password';
GRANT ALL PRIVILEGES ON smartspend.* TO 'smartspend_app'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend Setup (`backend/`)
```bash
cd backend
cp .env.example .env
# Edit backend/.env with your DB_USERNAME, DB_PASSWORD, and 32+ char JWT_SECRET
./mvnw clean test        # Runs unit & MockMvc integration tests (Windows: .\mvnw.cmd clean test)
./mvnw spring-boot:run   # Starts API on http://localhost:8080
```

### 3. Frontend Setup (`frontend/`)
```bash
cd frontend
cp .env.example .env     # Optional locally; Vite dev server proxies /api -> http://localhost:8080
npm install
npm run dev              # Starts React app on http://localhost:5173
```

---

## Environment Variables (Examples Without Real Secrets)

### Backend (`backend/.env.example`)
```ini
SERVER_PORT=8080
CORS_ALLOWED_ORIGINS=http://localhost:5173
DB_URL=jdbc:mysql://localhost:3306/smartspend?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=smartspend_app
DB_PASSWORD=your_mysql_password_here
JWT_SECRET=replace_with_a_strong_256_bit_secret_key_for_jwt_signing
JWT_EXPIRATION_MS=86400000
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=no-reply@smartspend.app
APP_FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env.example`)
```ini
VITE_API_URL=http://localhost:8080/api
```

---

## API Endpoint Documentation

| Module | Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | Public | Health check (`status: "UP"`) |
| **Auth** | `POST` | `/api/auth/register` | Public | Register user, hash password (BCrypt), return JWT |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticate user, return JWT + profile |
| **Auth** | `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user |
| **Auth** | `POST` | `/api/auth/forgot-password` | Public | Generate hashed reset token & email if SMTP set |
| **Auth** | `POST` | `/api/auth/reset-password` | Public | Verify single-use token & update password |
| **Profile** | `GET` | `/api/users/profile` | Bearer JWT | Fetch user profile & preferences |
| **Profile** | `PUT` | `/api/users/profile` | Bearer JWT | Update name, currency, and theme preference |
| **Profile** | `PUT` | `/api/users/change-password` | Bearer JWT | Verify current password & update |
| **Transactions** | `GET` | `/api/transactions` | Bearer JWT | Paginated/filtered transaction history |
| **Transactions** | `GET` | `/api/transactions/export` | Bearer JWT | Download filtered/monthly CSV report |
| **Transactions** | `POST/PUT/DELETE` | `/api/transactions`, `/{id}` | Bearer JWT | Create, update, or delete user transactions |
| **Budgets** | `GET/POST/PUT/DELETE` | `/api/budgets`, `/{id}` | Bearer JWT | Monthly limits with spent %, remaining, and alerts |
| **Savings Goals** | `GET/POST/PUT/DELETE` | `/api/savings-goals`, `/{id}` | Bearer JWT | Manage savings goals (`savedAmount <= targetAmount`) |
| **Savings Goals** | `POST` | `/api/savings-goals/{id}/add-savings` | Bearer JWT | Add contribution to a savings goal |
| **Dashboard** | `GET` | `/api/dashboard/summary` | Bearer JWT | KPIs, trends, insights, budgets & goal summaries |
| **Analytics** | `GET` | `/api/analytics/{weekly,monthly,yearly,category-breakdown,insights}` | Bearer JWT | Chart series & highest spending insights |

---

## Testing Instructions

- **Backend JUnit + MockMvc Suite**:
  ```bash
  cd backend
  .\mvnw.cmd clean test
  ```
- **Frontend Production Build**:
  ```bash
  cd frontend
  npm run build
  ```

---

## Deployment Options & Production Checklist

Frontend and backend are independently deployable:
- **Frontend (`frontend/`)**: Deploy static `dist/` on **Vercel** (`frontend/vercel.json`), **Netlify** (`frontend/public/_redirects`), **Cloudflare Pages**, or **Docker + Nginx** (`frontend/Dockerfile`). Set `VITE_API_URL=https://<backend-domain>/api`.
- **Backend (`backend/`)**: Deploy executable JAR (`./mvnw clean package -DskipTests`) or container (`backend/Dockerfile`) on **Render**, **Railway**, **Fly.io**, or **AWS/VPS** with `--spring.profiles.active=prod` (`application-prod.yml`).
- **Database**: Managed **MySQL 8.0** (AWS RDS, Aiven, Railway MySQL). Initialize schema once via `backend/src/main/resources/db/schema.sql` and run with `JPA_DDL_AUTO=validate` (no destructive `create-drop`). Enable automated daily snapshots/backups.
- **Additional Docs**: See [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md) for architecture deep-dive, resume bullets, and interview Q&A.
