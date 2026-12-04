# LMS AI Platform

A full-stack learning management application by M. Jemila.

*Live website:* https://lms-ai-platform-self.vercel.app/

*Repository:* https://github.com/jemilahyder-byte/lms-ai-platform

## Status

Deployed on Vercel with an Express backend and a Vite frontend.
The production database is hosted on Neon PostgreSQL.

Core learning workflows have been manually tested online, including
registration, login, course approval, enrollment, lesson progress,
quiz completion, certificate PDF download and a source-based AI tutor answer.

GitHub Actions checks have passed. Automated coverage is limited;
not every feature listed below has been verified in production.

## Technology

- React and Vite
- Node.js and Express
- PostgreSQL with pgvector
- JWT authentication and bcrypt password hashing
- Gemini AI
- PDFKit for certificates
- Nodemailer and Mailpit for local email testing
- Vercel and Neon for deployment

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


Wait for PostgreSQL to become healthy.

Schema migrations are stored in:

- backend/src/db/migrations
- backend/migrations

Apply numbered migrations in numeric order to a new database.
Do not rerun initial migrations against an existing populated database.

All numbered migrations were tested on an isolated local database
and created 27 public tables. The production schema was also checked
and contained 27 public tables.

## Backend configuration

Create backend/.env:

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

GEMINI_MODEL is optional. The current code defaults to
gemini-3.5-flash-lite. Model availability and API quotas depend
on the provider and account.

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


Open http://localhost:8025.

Mailpit captures test emails locally. External inbox delivery
requires a production SMTP service.

## Deployment

The root vercel.json configures:

- Express service: backend, entrypoint src/server.js
- Vite service: frontend, output directory dist
- /api/* routing to the backend
- Frontend routing, including the homepage

Configure these backend environment variables in Vercel:

- DATABASE_URL
- JWT_SECRET
- GEMINI_API_KEY

Use the exact variable names. Redeploy after changing environment
variables. Never put secrets in frontend code or VITE_* variables.

Production SMTP is not configured or verified.

Certificate generation explicitly imports the PDFKit Helvetica
and HelveticaBold font modules so deployment tracing includes them.

## Automated checks

With the backend running:

bash
npm test --prefix backend


Frontend checks:

bash
npm run lint --prefix frontend
npm run build --prefix frontend


GitHub Actions runs backend syntax checks, four API authentication
and validation tests, frontend lint and the frontend build.

The four API tests cover:

- Profile access without login
- Notifications access without login
- Invalid authentication token
- Empty registration input

These tests do not cover all database or user workflows.

## Production manual validation

Verified through the deployed website on 3–4 December 2026:

- Registration, login, logout and login again
- Instructor and admin role access
- Course creation and admin approval
- Module and lesson creation
- Enrollment using a separate student account
- Video playback and saved completion after refresh
- Quiz creation and a passing student result
- Certificate PDF download with student name, course title,
  issue date and certificate ID
- AI tutor answer about let and const, with a course source reference

The lesson used for playback testing contains a short sample video,
not a JavaScript teaching video. The lesson transcript contains
JavaScript material used in the AI tutor test.

These checks confirm the tested workflows, not complete production
coverage or a security audit.

## Additional local manual validation

Previously checked locally:

- Student login and instructor access restriction
- Instructor course listing
- Admin statistics, users and reports
- Student video playback and saved progress
- AI answer and matching course source
- Out-of-course question fallback
- Upload rejection above 5 MB
- Upload rejection for an unsupported extension
- Successful JavaScript submission and persistence after refresh

## Verified fresh database migration test

Run from the repository root using Bash.
PostgreSQL must already be running.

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


These commands target only lms_setup_check.
Do not rerun initial migrations on an existing populated database.

## Local demo accounts

Demo accounts were created in lms_setup_check.
Student, instructor and admin logins each returned HTTP 200
using the isolated API on port 4001.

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

The example password is for local testing only.
The script targets the Docker database lms_setup_check
and preserves existing account passwords.

Start the isolated API from the backend directory:

bash
node -r dotenv/config -e '
const url = new URL(process.env.DATABASE_URL);
url.pathname = "/lms_setup_check";
process.env.DATABASE_URL = url.toString();
process.env.PORT = "4001";
require("./src/server.js");
'


The frontend normally uses port 4000.
These demo accounts belong to the separate local test database,
not the public deployment.

Sample course provisioning and full application testing against
the fresh local database remain pending.

## Known limitations

- Not every feature has been tested in production.
- Tamil translation does not cover every dashboard.
- Keyboard checks are basic; a full accessibility audit is pending.
- Email delivery was tested locally with Mailpit only.
- Announcement email sending has no durable retry queue.
- Saved video position does not measure actual watch duration.
- Upload extension checks do not prove file-content safety.
- AI responses may be incorrect; users should review cited material.
- AI availability depends on API credentials, quotas and provider availability.
- The current sample video is intended for playback testing only.
## Screenshots

### AI course tutor
![AI tutor](docs/screenshots/ai-tutor.png)

### Course certificate
![Certificate](docs/screenshots/certificate.png)

### Instructor dashboard
![Instructor dashboard](docs/screenshots/instructor-dashboard.png)