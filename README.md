# LMS AI Platform

A full-stack learning management application by M. Jemila.

## Status

Local application implemented and manually tested.
GitHub Actions checks pass.
Public deployment is pending.

## Technology

- React and Vite
- Node.js and Express
- PostgreSQL with pgvector
- JWT authentication and bcrypt password hashing
- Gemini AI
- Nodemailer and Mailpit for local email testing

## Features

- Student, instructor and admin roles
- Course catalog, search, filters, enrollment and ratings
- Courses, modules and lessons
- Video playback and saved learning progress
- Assignments, file submissions and instructor grading
- Quizzes and results
- Certificates, badges and learning streaks
- AI tutor with course sources
- AI lesson study tools and study plans
- Instructor analytics
- Admin user management and discussion moderation
- Course discussions, replies and announcements
- In-app notifications and announcement emails
- Dark mode and basic keyboard navigation
- English and Tamil support for authentication and catalog text

## Local requirements

- Node.js 24 and npm
- Docker and Docker Compose
- A Gemini API key for AI features

## Install dependencies

From the repository root:

bash
npm ci --prefix backend
npm ci --prefix frontend


## Database

Start the local infrastructure:

bash
sudo docker-compose -p lms-ai -f infra/docker-compose.yml up -d


Wait for PostgreSQL to become healthy before using the application.

Schema migrations are stored in:

- backend/src/db/migrations
- backend/migrations

Apply numbered migrations in numeric order to a new database.
Do not rerun initial migrations against an existing database.

Fresh database installation and demo-data provisioning are still
being verified.

## Backend configuration

Create backend/.env with the configuration needed by your environment:

dotenv
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/DATABASE
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
GEMINI_API_KEY=REPLACE_WITH_YOUR_API_KEY
SMTP_HOST=127.0.0.1
SMTP_PORT=1025
SMTP_SECURE=false
MAIL_FROM="LMS AI Platform <no-reply@lms.local>"


Match DATABASE_URL to your PostgreSQL configuration.
Keep .env private and never commit real credentials.

## Run locally

Backend terminal:

bash
cd backend
npm start


Separate frontend terminal:

bash
cd frontend
npm run dev


Open the Local URL printed by Vite, normally:

http://localhost:5173

Keep both server terminals running.

## Local email testing

If the existing Mailpit container is stopped:

bash
sudo docker start lms-mailpit


Open:

http://localhost:8025

Mailpit captures test emails locally. External inbox delivery
requires a production SMTP service.

## Automated checks

With the backend running:

bash
npm test --prefix backend


Frontend checks:

bash
npm run lint --prefix frontend
npm run build --prefix frontend


GitHub Actions runs backend syntax checks, four API authentication
and validation tests, frontend lint, and the frontend build.

The four API tests cover:

- Profile access without login
- Notifications access without login
- Invalid authentication token
- Empty registration input

These tests do not cover all database or user workflows.

## Manual validation

The following were checked locally:

- Student login and instructor access restriction
- Instructor course listing
- Admin statistics, users and reports
- Student video playback and saved progress
- AI answer and matching course source
- Out-of-course question fallback
- Upload rejection above 5 MB
- Upload rejection for an unsupported extension
- Successful JS submission and persistence after refresh

## Known limitations

- Public deployment is pending.
- Tamil translation does not cover every dashboard.
- Keyboard checks are basic; a full accessibility audit is pending.
- Email delivery was tested with Mailpit.
- Announcement email sending has no durable retry queue.
- Saved video position does not measure actual watch duration.
- Upload extension checks do not prove file-content safety.
- Fresh database migrations were tested successfully on an isolated local PostgreSQL database and created 27 tables. Demo-data setup still needs verification.
## Verified fresh database migration test

All numbered migrations passed on an isolated local database and created 27 public tables.

Run these commands from the repository root using Bash. PostgreSQL must already be running.

Create a new test database once:

bash
sudo docker exec lms-ai_postgres_1 sh -c \
  'createdb -U "$POSTGRES_USER" lms_setup_check'


Apply migrations in numeric order:

bash
(
  for file in backend/src/db/migrations/00*.sql backend/migrations/00*.sql backend/src/db/migrations/01*.sql
  do
    echo "Applying: $file"
    sudo docker exec -i lms-ai_postgres_1 sh -c \
      'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d lms_setup_check' \
      < "$file" || exit 1
  done
  echo "ALL MIGRATIONS PASSED"
)


These commands target only lms_setup_check. Do not rerun the initial migrations on an existing populated database.

This verifies schema creation. Demo-data provisioning and application testing against the fresh database remain pending.
## Local demo accounts

Demo accounts were created in lms_setup_check. Student, instructor and admin logins each returned HTTP 200 using the isolated API on port 4001.

After completing the fresh database migrations:

bash
cd backend
sudo -v
DEMO_PASSWORD='DemoPractice123!' node scripts/seed-demo.cjs


| Email | Roles |
|---|---|
| demo-student@example.com | student |
| demo-instructor@example.com | instructor, student |
| demo-admin@example.com | admin, student |

The example password is for local testing only. The script targets the Docker database lms_setup_check and preserves existing account passwords.

To start the isolated API from the backend directory:

bash
node -r dotenv/config -e '
const url = new URL(process.env.DATABASE_URL);
url.pathname = "/lms_setup_check";
process.env.DATABASE_URL = url.toString();
process.env.PORT = "4001";
require("./src/server.js");
'


The frontend normally uses port 4000; these demo accounts belong to the separate test database. Sample course provisioning and full fresh-database application testing remain pending.