# MIT-ADT Student Pulse — Project Status

## Project Overview

MIT-ADT Student Pulse is a full-stack student competency assessment and development ecosystem developed for MIT-ADT University, Pune.

The platform supports student competency evaluation, skill-gap identification, personalized development pathways, institutional analytics, and training and placement readiness.

**Project Status:** Working Full-Stack Academic Prototype

## Completed Development Phases

### Phase 1 — Foundation and Design System
- React and Vite frontend.
- Tailwind CSS styling.
- Responsive application layout.
- University branding and shared design components.

### Phase 2 — Shared Shell, Roles and Navigation
- Landing portal and role selection.
- Student, Administrator and Training & Placement layouts.
- Shared navigation and role-specific interfaces.
- Responsive sidebar and navigation components.

### Phase 3 — Centralized Mock Data and Competency Framework
- Configurable competency framework.
- Four-year longitudinal illustrative student datasets.
- Centralized competency calculations and platform data.
- Shared ecosystem context.

### Phase 4 — Student Dashboard and Interaction Journey
- Student dashboard and profile.
- Competency assessments.
- Competencies and skill-gap analysis.
- Learning pathways.
- Projects, achievements and professional profile.
- Semester-wise historical views.

### Phase 5 — Longitudinal Case Studies
- Four-year student development case studies.
- Eight-semester historical comparisons.
- Competency progression and achievement tracking.
- Illustrative student profiles.

### Phase 6 — University Administration Dashboard
- University overview and analytics.
- School management.
- Student management and record inspection.
- Competency framework configuration.
- Assessment management.
- Institutional reports.

### Phase 7 — Training and Placement Dashboard
- Student readiness analytics.
- Cross-school competency analysis.
- Training program management.
- Internship and career opportunity matching.
- Placement readiness and reporting.

### Phase 8 — Integration, Quality Assurance and Deployment
- Frontend and backend integration.
- Production deployment through Vercel and Render.
- Responsive interface testing.
- Application navigation and workflow validation.

## Backend and PostgreSQL Integration

The backend was implemented using Node.js, Express.js, Prisma ORM and PostgreSQL hosted on Neon.

Completed capabilities include:

- Student registration and persistence.
- Retrieving registered student records.
- Student profile retrieval and updates.
- Assessment submission and retrieval.
- School and competency data APIs.
- Database health-check endpoint.
- Integration of registered student records into the Student, Admin and Training & Placement portals.
- Separation of registered students from illustrative case-study records.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | Neon PostgreSQL |
| ORM | Prisma 6 |
| Deployment | Vercel and Render |
| Version Control | Git and GitHub |

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL
- **Repository:** https://github.com/gauravdurgade/mit-adt-studentpulse

## Current Implementation Status

The application is deployed and its main workflows have been manually verified.

Verified workflows include:

- Student registration and database persistence.
- Registered student visibility in the Administration portal.
- Student record inspection.
- Student portal data retrieval.
- Training and Placement student selection.
- Competency-based internship and opportunity matching.
- Data persistence across page refreshes.

## Known Limitations

This is a working academic prototype, not a fully production-ready university information system.

- Some longitudinal case-study records (`5` demo cohorts across `4` analytics Schools) and competency scores are illustrative.
- Readiness estimates and opportunity matching are demonstration calculations, not actual employment predictions, and no placement/internship/training outcomes are fabricated for newly registered students.
- Uploaded document metadata persists in PostgreSQL, while binary file previews stay active in browser session memory only (`URL.createObjectURL`) and expire on reload.
- Admin competency framework overrides, assessment cycle toggles, Student catalog activity demo enrollments, and T&P program enrollments currently persist locally in browser state/`localStorage` rather than PostgreSQL.
- Secure authentication and server-side role-based authorization remain future requirements.
- Production use with sensitive student information requires additional security controls.

## Future Enhancements

- University Single Sign-On.
- Secure authentication and role-based authorization.
- Faculty and mentor approval workflows.
- Secure student document management.
- Advanced competency recommendations.
- Further institutional integrations.

---

**MIT-ADT Student Pulse — Measuring Growth. Enabling Excellence.**
