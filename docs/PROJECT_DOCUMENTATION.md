# SmartSpend – Complete Project Documentation & Interview Guide

---

## 1. Project Overview
**SmartSpend** is a full-stack Personal Budget Management System built with **React, Tailwind CSS, Chart.js, Java 21, Spring Boot, Spring Security, JWT, Spring Data JPA, Hibernate, and MySQL 8.0**. It enables individuals to record income and expenses, enforce category-wise monthly budgets with proactive alerts, track savings goals, export CSV financial reports, and inspect interactive spending analytics.

## 2. Problem Statement
Many students and early-career professionals rely on manual spreadsheets or disconnected banking apps that make it difficult to see category-level spending trends, receive timely budget warnings before overspending, or track savings milestones in one place with strong data privacy.

## 3. Objectives
- Provide a clean, responsive personal finance dashboard with real-time calculations backed by MySQL.
- Implement stateless JWT authentication with BCrypt password hashing and strict user-level data isolation.
- Deliver actionable financial visibility through Chart.js reports, month-over-month comparisons, and CSV exports.
- Engineer production-grade REST APIs following clean layered architecture (`Controller -> Service -> Repository -> Entity`) with DTO boundaries and automated tests.

## 4. Main Features
- **Authentication**: Register, Login (`Remember Me`), Logout, session restoration (`GET /api/auth/me`), Forgot Password & Reset Password via SHA-256 hashed single-use tokens and optional SMTP email delivery.
- **Dashboard**: 4 KPI cards (Income, Expenses, Remaining Balance, Savings), month-over-month deltas, Smart Spending Insights (including unusual spending detection >= 25% above 3-month trailing average), Chart.js visualizations, and quick actions.
- **Transaction Management**: Full CRUD, debounced search, filters (category, type, date range), server-side pagination, and CSV export with formula-injection protection.
- **Budget Management**: Overall and category-wise monthly limits, automatic spent/remaining calculation, `80%` warning & `100%` exceeded status badges, and session-deduplicated alert banners.
- **Analytics**: Weekly, monthly, and yearly reports, category breakdown doughnut, highest spending category highlight, and monthly CSV download.
- **Savings Goals**: Target milestones, contribution logging, validation preventing `savedAmount > targetAmount`, completion status, and deadline countdown summaries.
- **Profile & Settings**: Profile updates, currency preference (`INR`, `USD`, `EUR`, `GBP`), password change, and Emerald Green Light/Dark mode toggle.

## 5. Technology Stack
- **Frontend**: React 18, JavaScript, Vite, Tailwind CSS, React Router v6, Axios, Chart.js (`react-chartjs-2`), Lucide React.
- **Backend**: Java 21, Spring Boot 4, Spring Web MVC, Spring Security 7, Spring Data JPA, Hibernate ORM, JJWT 0.12.6, Jakarta Bean Validation, Spring Boot Mail (`JavaMailSender`), Maven.
- **Database**: MySQL 8.0 (production/local), H2 in MySQL mode (automated test suite).

## 6. Database Design
Five normalized InnoDB tables with foreign keys (`ON DELETE CASCADE`) and targeted indexes:
1. **`users`**: `id` (PK), `full_name`, `email` (unique `uk_users_email`), `password_hash`, `currency`, `theme_preference`, `created_at`, `updated_at`.
2. **`transactions`**: `id` (PK), `user_id` (FK -> `users.id`), `title`, `amount` (`DECIMAL(12,2)`), `category`, `type` (`INCOME`/`EXPENSE`), `transaction_date`, `description`, timestamps; composite indexes `(user_id, transaction_date)` and `(user_id, type, category)`.
3. **`budgets`**: `id` (PK), `user_id` (FK -> `users.id`), `category`, `monthly_limit` (`DECIMAL(12,2)`), `budget_month`, `budget_year`, timestamps; unique constraint `(user_id, category, budget_month, budget_year)`.
4. **`savings_goals`**: `id` (PK), `user_id` (FK -> `users.id`), `goal_name`, `target_amount` (`DECIMAL(12,2)`), `saved_amount` (`DECIMAL(12,2)`), `target_date`, timestamps.
5. **`password_reset_tokens`**: `id` (PK), `user_id` (FK -> `users.id`), `token_hash` (unique SHA-256), `expires_at`, `used`, `created_at`.

## 7. API Architecture
- RESTful JSON endpoints under `/api/**` with strict Request/Response DTOs (`java.lang.Record`).
- Centralized `@RestControllerAdvice` (`GlobalExceptionHandler`) returning consistent `ApiErrorResponse` payloads for `400`, `401`, `403`, `404`, `405`, `409`, and `500`.
- `PagedResponse<T>` wrapper for stable paginated responses.

## 8. Security Implementation
- **Stateless JWT**: `OncePerRequestFilter` (`JwtAuthenticationFilter`) validates HS256 Bearer tokens and populates `SecurityContextHolder`.
- **BCrypt Strength 12**: `BCryptPasswordEncoder(12)` hashes all passwords before persistence.
- **Zero Trust in Frontend IDs**: Services always resolve `User` via `SecurityUtils.getCurrentUserEmail()` (`SecurityContextHolder`), ensuring users can only read/modify their own records.
- **Secrets Hygiene**: Database credentials, `JWT_SECRET`, and SMTP credentials load strictly from environment variables (`backend/.env` is gitignored).
- **CSV Safety**: Leading `=`, `+`, `-`, `@`, `\t`, `\r` characters are prefixed with `'` to mitigate Excel formula injection.

## 9. Testing Summary
- **Backend Automated Suite (`14` JUnit 5 & MockMvc tests)**:
  - `Phase4EntitiesRepositoryTest` (3 tests): Entity relationships, JPQL sum queries, unique email, Bean Validation constraints.
  - `Phase5RestApiTest` (3 tests): Transaction CRUD/filters, Budget 80%/100% alerts, Savings Goals bounds, Dashboard/Analytics aggregations, cross-user isolation.
  - `Phase6SecurityJwtTest` (4 tests): Registration, BCrypt verification, login, `/api/auth/me`, expired/tampered JWTs, profile/password change, single-use reset flow, JWT cross-user isolation.
  - `Phase8AdvancedFeaturesTest` (3 tests): Filtered CSV export & formula neutralization, missing-SMTP safety + mocked `JavaMailSender`, dashboard MoM deltas & unusual spend detection, `405`/`404` handling.
  - `SmartSpendApplicationTests` (1 test): Context load & `GET /api/health`.
- **Live Full-Stack MySQL 8.0 QA**: Verified SPA routes, auth flows, CRUD persistence, analytics, CSV export, and cross-user isolation end-to-end against MySQL 8.0.

## 10. Future Scope
- Recurring transactions & automated scheduled reminders.
- Multi-member shared household budgets.
- Receipt OCR attachment scanning and bank CSV import.
- Refresh-token rotation with Redis session revocation list.

---

## 11. Resume-Ready Project Description

**SmartSpend – Personal Budget Management System** *(React, Tailwind CSS, Chart.js, Java 21, Spring Boot, Spring Security, MySQL)*
- Engineered a full-stack personal finance web application with a responsive **React + Tailwind CSS** dashboard (light/dark themes) and interactive **Chart.js** cashflow, category, and trend visualizations.
- Designed and implemented **20+ RESTful APIs** in **Spring Boot** following a layered `Controller → Service → Repository` architecture with **Spring Data JPA/Hibernate**, **MySQL 8.0**, `BigDecimal` precision, and custom `@RestControllerAdvice` error handling.
- Secured all endpoints using **Spring Security**, stateless **HS256 JWT authentication**, **BCrypt** password hashing, strict user-scoped authorization checks, and SHA-256 single-use password reset tokens with **JavaMailSender** SMTP integration.
- Built dynamic monthly budget alerts (`80%`/`100%`), month-over-month unusual spending insights, and formula-injection-safe **CSV report exports**, verified with **14 JUnit/MockMvc integration tests**.

---

## 12. Interview Explanation & Technical Q&A

**30-Second Pitch**:
> "SmartSpend is a full-stack personal budget manager I built using React, Tailwind CSS, Chart.js, Spring Boot, and MySQL 8.0. Users securely register and authenticate via stateless JWTs, log income and expenses, set monthly category budgets with 80% and 100% alerts, track savings goals, and export filtered CSV reports. On the backend, I focused on strict user data isolation, `BigDecimal` financial precision, DTO boundaries, and full JUnit/MockMvc test coverage."

**Common Technical Questions & Answers**:
1. **Why use `BigDecimal` instead of `double` for money?**  
   `double` uses binary floating-point representation, which introduces rounding errors (e.g., `0.1 + 0.2 != 0.3`). `BigDecimal` mapped to MySQL `DECIMAL(12,2)` preserves exact decimal arithmetic.
2. **How do you prevent User A from accessing User B's transactions?**  
   Endpoints never accept a `userId` parameter. `SecurityUtils` extracts the authenticated user's email from the validated JWT in `SecurityContextHolder`, and repository queries filter by `(id, userId)`, returning `404` for unauthorized IDs.
3. **Why use DTOs instead of returning JPA `@Entity` objects directly?**  
   DTOs (`Java records`) decouple API contracts from database schema, prevent accidental serialization of sensitive fields like `passwordHash`, and eliminate Jackson lazy-loading / circular reference issues.
4. **How does your Forgot Password flow stay secure?**  
   `AuthService` generates a 32-byte `SecureRandom` token, stores only its **SHA-256 hash** with a 15-minute expiry in `password_reset_tokens`, returns a non-enumerating generic response, and invalidates the token immediately after one use.
5. **How did you handle CSV export security?**  
   `CsvExportService` quotes cells per RFC-4180 and prefixes values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` to prevent spreadsheet formula injection.
