# Smart Check-In — Project Context and Agent Instructions

## Purpose and scope

Smart Check-In is an Academy attendance management system. Its goal is to record attendance in seconds without paper lists and reduce fraudulent check-ins. Three missed classes should trigger a student follow-up through the future Core Engine / Retention Radar integration.

Repository: `smart-check-in-crud`. This is the learning-oriented CRUD implementation, not the previously built full Smart Check-In application. Do not assume features from another repository exist here.

## Current development stage

The current priority is a local REST CRUD API backed by PostgreSQL. The developer is learning backend development and wants to understand the implementation, not just receive generated code.

Based on the conversation, PostgreSQL was configured in Docker, Prisma schema was written, Express startup was implemented, and User CRUD was being tested. A stopped database container, an incorrect `req.body.id` lookup, and a typo in the DELETE route were diagnosed. Course CRUD was the next recommended task. Its completion and the current repository state have not been verified. Inspect the actual files before claiming anything is complete.

## Technology stack

- Node.js, TypeScript, ESM, Express.
- PostgreSQL 17 (`postgres:17-alpine`) running in Docker.
- Prisma ORM 7 (reported CLI version 7.10.1), `@prisma/client`, `@prisma/adapter-pg`, `pg`.
- `dotenv` for environment variables, `tsx` for development execution.
- bcrypt for password hashing; Zod for runtime validation (recommended, verify installation).
- npm and Postman for local development and API testing.

## Local environment

The existing Docker image is `crud-postgres`, container is `crud-db`, database is `crud_app`. The host PostgreSQL occupies port 5432, so the Docker container maps `127.0.0.1:5433` to its internal port 5432. The Express API uses port 4000. Never stop the host database merely to run this project.

Local development `.env` format (example credentials only):

```dotenv
DATABASE_URL="postgresql://postgres:root@localhost:5433/crud_app?schema=public"
PORT=4000
```

Do not commit `.env`, production credentials, or generated secrets. Do not use these example credentials in production.

Useful commands:

```bash
docker ps -a
docker start crud-db
docker exec crud-db pg_isready -U postgres -d crud_app
# Optional: enable restart policy for the existing container
docker update --restart unless-stopped crud-db
npx prisma format
npx prisma validate
npx prisma migrate dev --name descriptive_name
npx prisma generate
npx prisma studio
npm run dev
npm run typecheck
```

Verify scripts in package.json before using them. Never reset the database, delete a container/volume, or run destructive migrations without explicit approval. The original container was created without an explicitly named volume; inspect mounts before changing it. Do not recreate it just to fix a stopped container.

## Architecture

Expected structure (actual repository is authoritative):

```text
smart-check-in-crud/
├── Dockerfile
├── package.json
├── package-lock.json
├── prisma.config.js
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── generated/prisma/
└── src/
    ├── app.ts
    ├── server.ts
    ├── db.ts
    ├── routes/
    ├── controllers/
    ├── services/
    ├── validators/
    ├── middlewares/
    └── utils/
```

Request flow: HTTP → Router → Controller (or validation middleware) → Service → Prisma Client → PrismaPg adapter → pg driver → PostgreSQL.

- `app.ts`: Express configuration, JSON parsing, route registration, 404 handler, final error middleware. Export the app without listening.
- `server.ts`: startup, database readiness check, HTTP listener. A successful `$connect()` alone may not prove database reachability with a lazy driver pool; use `await prisma.$queryRaw\`SELECT 1\`` to verify.
- `db.ts`: shared PrismaClient instance per process, PostgreSQL driver adapter, runtime database URL. Avoid creating a client per request.
- Routes: map HTTP methods and paths to controllers; no business logic.
- Controllers: parse/validate params, query and body, invoke services, send HTTP response, forward errors using `next(error)`.
- Services: business logic and database operations; no Express req/res.
- Validators: runtime validation of untrusted request data.
- Error middleware: consistent JSON errors, no stack traces or secrets in responses.

Follow existing ESM import conventions (the developer has used `.js` specifiers in `.ts` source files). Check tsconfig and package.json rather than changing conventions unnecessarily.

## Prisma configuration

`prisma/schema.prisma` describes models and relations. `prisma.config.js` configures the CLI schema path, migration path and DATABASE_URL; it is separate from the runtime adapter in `src/db.ts`.

Expected generator:

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "ts"
}

datasource db {
  provider = "postgresql"
}
```

`prisma migrate dev` changes database structure and records migrations; `prisma generate` generates client code. Run both as appropriate after schema changes. Do not manually edit generated code.

## Domain model (agreed initial design)

Read the actual `schema.prisma` for exact field names and types. The intended schema contains:

| Model | Fields | Relationships / constraints |
|---|---|---|
| User | id Int, name, email, password, role, createdAt, updatedAt | email unique; lecturer groups, enrollments, attendance |
| Course | id Int, name, description optional, createdAt, updatedAt | one course has many groups |
| Group | id Int, name, courseId, lecturerId, createdAt, updatedAt | belongs to Course and User (lecturer); many enrollments and sessions |
| Enrollment | id Int, studentId, groupId, createdAt | belongs to User and Group; unique(studentId, groupId) |
| Session | id Int, groupId, title, startsAt DateTime, endsAt DateTime, status, createdAt, updatedAt | belongs to Group; many attendance records |
| Attendance | id Int, sessionId, studentId, status, checkedAt optional DateTime, note optional, createdAt, updatedAt | belongs to Session and User; unique(sessionId, studentId) |

Enums:
- Role: STUDENT, LECTURER, STAFF. Default STUDENT.
- SessionStatus: SCHEDULED, ACTIVE, COMPLETED, CANCELLED. Default SCHEDULED (not SHCHEDULED).
- AttendanceStatus: PRESENT, LATE, ABSENT, EXCUSED.

Physical table names: `users`, `courses`, `groups`, `enrollments`, `sessions`, `attendance`. IDs are auto-incrementing integers. Foreign keys enforce existence, not user roles. Service logic must enforce role and membership constraints. Use DateTime for session times and validate endsAt > startsAt. Do not silently rename `checkedAt` to `checkedInAt`; inspect schema first.

## Planned REST API

Base prefix `/api/v1`. These are planned endpoints, not a claim that all are implemented.

| Resource | Method and relative path | Purpose |
|---|---|---|
| Users | POST /users; GET /users; GET /users/:id; PATCH /users/:id; DELETE /users/:id | User CRUD |
| Courses | POST /courses; GET /courses; GET /courses/:id; PATCH /courses/:id; DELETE /courses/:id | Course CRUD |
| Courses | GET /courses/:id/groups | Course groups |
| Groups | POST /groups; GET /groups; GET /groups/:id; PATCH /groups/:id; DELETE /groups/:id | Group CRUD |
| Groups | GET /groups/:id/students; GET /groups/:id/sessions | Related students and sessions |
| Enrollments | POST /enrollments; GET /enrollments; GET /enrollments/:id; DELETE /enrollments/:id | Membership management |
| Sessions | POST /sessions; GET /sessions; GET /sessions/:id; PATCH /sessions/:id; DELETE /sessions/:id | Session CRUD |
| Sessions | GET /sessions/:id/attendance | Session attendance |
| Attendance | POST /attendance; GET /attendance; GET /attendance/:id; PATCH /attendance/:id | Manual attendance management |
| Attendance | GET /users/:id/attendance | Student attendance history |

No ordinary DELETE for Attendance is planned because historical records should be preserved. Enrollment PATCH is not required for initial scope; a transfer can later be handled transactionally. Do not blindly cascade-delete historical records. Related-resource endpoints can be implemented after basic CRUD.

Future filters: users by role; groups by courseId/lecturerId; enrollments by studentId/groupId; sessions by groupId/status; attendance by studentId/sessionId/status. Pagination can be added later.

### Request body examples

```json
{"name":"David","email":"david@example.com","password":"examplePassword123","role":"LECTURER"}
```
```json
{"name":"Backend Development","description":"Node.js and PostgreSQL"}
```
```json
{"name":"Backend Group 01","courseId":1,"lecturerId":2}
```
```json
{"studentId":5,"groupId":1}
```
```json
{"groupId":1,"title":"PostgreSQL","startsAt":"2026-12-01T10:00:00Z","endsAt":"2026-12-01T12:00:00Z"}
```
```json
{"sessionId":1,"studentId":5,"status":"PRESENT"}
```

## Validation, errors and security

- URL IDs come from `req.params.id`, not `req.body.id`; validate and convert to positive integers before passing to Prisma. `req.query` is for filters. TypeScript annotations do not validate runtime input.
- `router.delete('/:id', deleteUser)` is correct; `router.delete('/"id', ...)` is incorrect.
- Hash passwords on create and whenever changed. The developer used bcrypt cost 10; preserve or discuss changes explicitly. Validate bcrypt's 72-byte input limit if using bcrypt.
- Never return password hashes. `omit: { password: true }` excludes the field; `select: { password: true }` returns it. Prefer explicit safe selections or global omit as appropriate. Login may explicitly retrieve the hash, but never return it to the client.
- Use allowlisted validated request fields; never accept arbitrary role changes from unprivileged users.
- HTTP 200 read/update, 201 create, 204 delete (empty response), 400 invalid input, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 503 database unavailable, 500 unexpected error.
- Prisma P2002 unique conflict → 409; P2025 missing record → 404; P2003 foreign-key conflict → 409; P1001 unavailable DB → 503. `findUnique()` can return null; handle it as 404 in get-by-id.
- Install JSON error middleware after all routes and the normal 404 handler. Avoid exposing stack traces in HTTP responses.
- Group lecturer must be LECTURER; Enrollment student must be STUDENT; Attendance student must belong to the session's group. Composite unique constraints prevent duplicate enrollment/check-in even with concurrent requests.
- Current CRUD is for local learning. Authentication and scoped RBAC are required before exposing it publicly.

## Roles (proposed authorization design)

- STUDENT: view own groups and attendance history; check in for eligible sessions. No arbitrary attendance changes.
- LECTURER: manage sessions and attendance for assigned groups only; start/end sessions and correct attendance.
- STAFF: manage users, courses, groups, enrollments and sessions, and view Academy-wide attendance.

Do not implement permissions by trusting a role or studentId supplied by the client. Once authentication exists, derive identity from the authenticated session/token and enforce resource ownership or membership.

## Future product requirements (not current CRUD scope)

1. Lecturer starts a session and displays a short-lived rotating QR code.
2. Authenticated student scans QR on a mobile page.
3. Backend verifies signed token expiration, session state, membership, and trusted Academy network evidence; duplicate attendance prevented by database constraints.
4. Backend records attendance and calculates lateness using server time and a defined policy.
5. WebSockets update the lecturer's live attendance view.
6. Lecturer can correct mistakes (future Slack override integration with authorization and audit trail).
7. Session completion records absent students according to the applicable roster and policy.
8. Attendance history integrates with Core Engine / Retention Radar for follow-up after three missed classes.

Network verification requires a trusted deployment/network design: a normal browser cannot reliably read Wi-Fi SSID. Rotating QR alone does not eliminate cheating. Exact QR lifetime, late threshold, missed-class policy, roster history and integration contracts are not finalized. Ask before introducing major assumptions. Redis, WebSocket, JWT, Slack and frontend work are deferred until core CRUD is stable.

## Implementation order

User → Course → Group → Enrollment → Session → Attendance. Then validation/error handling hardening, authentication/RBAC, session lifecycle, QR/network verification, real-time updates and integrations. Validate and test each CRUD before moving on.

## Instructions for Codex

- Read this file, then inspect relevant repository source files before answering project-specific questions. Treat code as the source of truth for implementation status; distinguish implemented, planned and recommended features.
- Answer questions in Russian by default; preserve English technical terminology and code identifiers. Explain clearly, with examples from the actual project. The developer may request Armenian or English instead.
- When asked to explain code, explain the role of each layer, data flow, runtime behavior and why the approach is used. Use SQL equivalents when helpful, labeled as conceptual unless obtained from real query logs.
- When asked what to do next, give concrete incremental steps, filenames, function signatures, endpoints and expected results. Encourage understanding; do not unnecessarily generate entire subsystems.
- Do not edit files, execute mutating commands, or implement additional features merely because the developer asked a question. Make changes only when explicitly requested. Keep requested changes focused.
- For debugging, trace the actual error, inspect relevant routes/controllers/services/schema and configuration, identify the root cause, and explain how to verify the fix. Do not guess that a database or test passed.
- Preserve existing architecture and style unless there is a reason to change it. Do not introduce dependencies or rename models without explaining the need.
- When implementing code, validate inputs, preserve data integrity, avoid leaking secrets, handle errors, and run relevant non-destructive checks where available. Report actual results and blockers.
- Never claim the project is production-ready based only on a successful CRUD request or build.
