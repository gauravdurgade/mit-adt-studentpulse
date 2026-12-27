# MIT-ADT Student Pulse (`STUDENTPULSE`) Backend API

Express.js + Prisma + Neon PostgreSQL backend service powering the **MIT-ADT Student Pulse** full-stack MVP.

## Prerequisites

- Node.js 20+ (tested locally with Node 24)
- A Neon PostgreSQL connection string (`DATABASE_URL` with `?sslmode=require`)

## Local Setup Instructions

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your local `backend/.env` file from the template (`.env` and `.env.*` are ignored by Git):
   ```bash
   cp .env.example .env
   ```
   Configure in `backend/.env` (never commit secrets):
   - `PORT=4000`
   - `CORS_ORIGIN=http://localhost:5173` (comma-separated allowed origins in production, e.g. your Vercel URL)
   - `DATABASE_URL="postgresql://USER:PASSWORD@HOST-pooler.REGION.aws.neon.tech/neondb?sslmode=require"`

3. Validate, generate Prisma Client, run migrations, and seed baseline Schools, Competencies, and the 5 demo case-study cohorts:
   ```bash
   npm run prisma:validate
   npm run prisma:generate
   npm run prisma:migrate
   npm run db:seed
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```
   Or for standard / Render execution:
   ```bash
   npm start
   ```

## Render Production Deployment Notes

- **Root Directory:** `backend`
- **Build Command:** `npm install && npx prisma generate`
- **Start Command:** `npm start`
- **Required Environment Variables:** `DATABASE_URL` (Neon pooled URI), `CORS_ORIGIN` (production Vercel origin), optional `NODE_ENV=production`.

## Implemented API Endpoints

- `GET /api/health` — Service health and live PostgreSQL connectivity check (`SELECT 1` + latency).
- `GET /api/schools` — Lists Schools (`?registration=true` for 9 registration Schools; `?analytics=true` for 4 analytics Schools).
- `GET /api/competencies` — Lists all 7 competency dimensions ordered by `displayOrder`.
- `GET /api/students` — Lists students (`?schoolId=`, `?caseStudy=true|false`, `?includeDetails=true`).
- `POST /api/students` — Registers a new student (`isCaseStudy: false`) with basic details, optional Freshers Profile + document metadata, and an initial `NOT_STARTED` Sem I baseline assessment.
- `GET /api/students/:id` — Returns a student record with assessments, results, pathways, and activities by `id`, `enrollmentNo`, or `registrationCode`.
- `PATCH /api/students/:id` — Updates a registered student's contact info and Freshers Profile. Case-study records (`isCaseStudy: true`) are protected and return `403 CASE_STUDY_PROTECTED`.
- `GET /api/students/:id/assessments` — Lists chronological semester assessments and 7-dimension results for a student.
- `POST /api/students/:id/assessments` — Saves/upserts Sem I–VIII assessment scores across all 7 competency dimensions (`Assessment` + `AssessmentResult` + Sem I `initialBaseline`). Case-study records return `403 CASE_STUDY_PROTECTED`.

## Prototype Security Scope

- This backend MVP intentionally omits authentication, password storage, sessions, and server-side RBAC for demonstration purposes. Do not deploy as an authenticated institutional system without adding real university identity verification and authorization middleware.
