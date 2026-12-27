
# MIT-ADT Student Pulse

### Student Competency Assessment & Development Ecosystem

**Measuring Growth. Enabling Excellence.**

MIT-ADT Student Pulse is a full-stack student competency assessment and development platform designed to help students understand their competencies, identify skill gaps, explore personalized learning pathways, and track their academic and professional development.

The platform provides separate experiences for Students, University Administrators, and Training & Placement teams.

## Live Demo

- **Application:** https://mit-adt-elevate.vercel.app
- **Backend API:** https://student-pulse-backend.onrender.com
- **Source Code:** https://github.com/gauravdurgade/mit-adt-studentpulse

## Key Features

### 1. Student Portal
- Student dashboard with competency scores and readiness estimates.
- Semester-wise competency tracking.
- Competency assessments and skill-gap analysis.
- Personalized learning pathways.
- Projects, achievements, and professional profile.
- Student registration and fresher profile management.

### 2. University Administration Portal
- University-wide overview and analytics.
- Student directory and record inspection.
- School and student management.
- Configurable competency framework.
- Assessment cycle management.
- Institutional analytics and reporting.

### 3. Training & Placement Portal
- Cross-school student readiness overview.
- Student competency and skill-gap analytics.
- Training program management.
- Internship and career opportunity matching.
- Placement readiness analysis.
- Reports and data exports.

### 4. Longitudinal Case Studies
- Four-year student development journeys.
- Historical semester-wise competency comparisons.
- Illustrative student profiles and achievements.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 6 |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## System Architecture

```text
                 STUDENT PULSE
                       |
             React + Vite Frontend
                       |
                 API Client
                       |
              Express.js Backend
                       |
                  Prisma ORM
                       |
               Neon PostgreSQL
```

The frontend is deployed on Vercel, while the backend API is deployed on Render. PostgreSQL database services are provided through Neon.

## Project Structure

```text
mit-adt-studentpulse/
|
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   |-- schema.prisma
|   |   |-- seed.js
|   |
|   |-- src/
|   |   |-- lib/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- app.js
|   |   |-- server.js
|   |
|   |-- .env.example
|   |-- package.json
|
|-- public/
|   |-- assets/
|
|-- src/
|   |-- components/
|   |-- context/
|   |-- data/
|   |-- pages/
|   |-- utils/
|
|-- index.html
|-- package.json
|-- vite.config.js
|-- vercel.json
```

## Local Setup

### Prerequisites

- Node.js 20 or later
- npm
- PostgreSQL database (Neon recommended)

### 1. Clone the repository

```bash
git clone https://github.com/gauravdurgade/mit-adt-studentpulse.git
cd mit-adt-studentpulse
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure:

```env
PORT=4000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
```

Never commit database credentials or private environment variables.

### 4. Generate Prisma Client & Seed Data

```bash
npm run prisma:generate
```

For an existing database with migrations, apply them and seed baseline data using:

```bash
npx prisma migrate deploy
npm run db:seed
```

### 5. Start the backend

```bash
npm run dev
```

The backend runs locally on port 4000 by default.

### 6. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal, normally:

```text
http://localhost:5173
```

In development, Vite proxies `/api/*` requests to `http://localhost:4000` (`vite.config.js`). For Vercel production builds, configure `VITE_API_BASE_URL` to point to the Render backend.

## Backend API

The backend provides REST API functionality for:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend and database health |
| GET | `/api/schools` | Retrieve school information |
| GET | `/api/students` | Retrieve student records |
| POST | `/api/students` | Register a student |
| GET | `/api/students/:id` | Retrieve a student record |
| PATCH | `/api/students/:id` | Update registered student profile (`403` for case studies) |
| GET | `/api/competencies` | Retrieve competency framework |
| GET | `/api/students/:id/assessments` | Retrieve student assessments |
| POST | `/api/students/:id/assessments` | Submit an assessment (`403` for case studies) |

## Database Design

The Prisma data model includes:

- School
- Student
- Competency
- Assessment
- AssessmentResult
- LearningPathway
- LearningActivity

Registered student records are stored in PostgreSQL. Illustrative longitudinal case-study records are distinguished from registered records through the `isCaseStudy` field (`isCaseStudy: true` for the five 8-semester case studies across the 4 analytics Schools; `isCaseStudy: false` for registered students across the 9 registration Schools, totaling 10 unique `School` rows and 7 competency dimensions including `Sports`).

### Current Persistence Scope

- **PostgreSQL-backed:** Schools (`10`), Competency dimensions (`7`), seeded longitudinal case studies (`5`), newly registered students + Freshers Profiles + uploaded document **metadata**, and submitted Sem I–VIII competency assessments.
- **Browser-local / session-only:** Uploaded binary file previews (`URL.createObjectURL` in current session memory only), Admin competency framework weight/target overrides (`localStorage`), assessment cycle toggles (React state), Student catalog activity demo enrollments (`localStorage`), and T&P training program enrollments (`localStorage`).

## Deployment

### Frontend
Hosted on Vercel (`https://mit-adt-elevate.vercel.app`) with `vercel.json` SPA rewrites and `VITE_API_BASE_URL` pointing to the backend.

### Backend
Hosted on Render (`https://student-pulse-backend.onrender.com`) as a Node.js web service (`backend` root directory, build command `npm install && npx prisma generate`, start command `npm start`).

### Database
Hosted on Neon PostgreSQL and accessed through Prisma.

Environment variables are configured separately in the respective deployment platforms.

## Important Notes

This project is a working academic full-stack prototype.

- Some student profiles and longitudinal case studies use illustrative demo data.
- Competency weights, assessment targets, and readiness estimates are configurable illustrative values, not official university evaluations.
- Role switching is currently a demonstration interface and is not a substitute for secure authentication or server-side role-based authorization.
- The application is not intended for storing real sensitive university student information until appropriate authentication, authorization, and security controls are implemented.

## Future Scope

- University Single Sign-On integration.
- Secure role-based access control.
- Faculty and mentor approval workflows.
- Advanced competency recommendations.
- Secure student document storage.
- Expanded institutional integrations.

## Developer

**Gaurav Durgade**

B.Tech — Computer Science and Engineering  
MIT-ADT University, Pune

---

*MIT-ADT Student Pulse — Measuring Growth. Enabling Excellence.*
