# How to run Smart Check-In

The local project consists of PostgreSQL in Docker, an Express API, and a Next.js frontend.
Start them in this order: database → backend → frontend.
The code currently registers the API routes and pages for Users and Courses.

## Regular startup

If dependencies are already installed, `.env` is configured, Prisma Client has been
generated, and the database is ready, follow these steps.

### Start PostgreSQL and the backend in the first terminal

Go to the project root:

```bash
cd /home/sergey/smart-check-in-crud
```

On another computer, use the path to your own copy of the project.

Start the existing container and check that the database is ready:

```bash
docker start crud-db
docker exec crud-db pg_isready -U postgres -d crud_app
```

The readiness check should return `accepting connections`. Then start the API:

```bash
npm run dev
```

API address: <http://localhost:4000>. Keep this terminal open.

### Start the frontend in the second terminal

```bash
cd /home/sergey/smart-check-in-crud/web
npm run dev
```

Open <http://localhost:3000>. If Next.js selects a different port, use the address
printed in its output. Keep this terminal open too.

The frontend sends requests to `/api/v1`, and Next.js forwards them to
`http://localhost:4000/api/v1`. The backend must therefore run on port `4000`,
or you must update `web/next.config.ts` to match.

## Setup after cloning

You need Node.js 22.12 or later in the 22.x release line, or Node.js 24, npm, and
a running Docker installation. Run the commands below from the project root.

### Install dependencies

```bash
npm ci
npm --prefix web ci
```

The project has two `package.json` files, so dependencies are installed separately.
Keep both `package-lock.json` files in Git.

### Environment variables

If `.env` does not exist yet, create it from the template:

```bash
cp .env.example .env
```

Do not overwrite an existing configured `.env`. Replace `CHANGE_ME` in
`DATABASE_URL` with the password of the existing `crud-db` container.

PostgreSQL is available on port `5433` on the host and port `5432` inside the
container. You do not need to stop the system PostgreSQL instance on port `5432`.
The current frontend does not require a separate `.env` file.

### Database

First, check whether the container exists:

```bash
docker ps -a --filter name=crud-db
```

If it exists, use `docker start crud-db`. Do not recreate the container or volume
just to restart a stopped database.

Only on a new computer where `crud-db` does not exist, create the container:

```bash
docker volume create crud-postgres-data
docker run --name crud-db \
  --publish 127.0.0.1:5433:5432 \
  --env POSTGRES_USER=postgres \
  --env POSTGRES_PASSWORD=CHANGE_ME \
  --env POSTGRES_DB=crud_app \
  --volume crud-postgres-data:/var/lib/postgresql/data \
  --detach postgres:17-alpine
```

Before running this command, replace `CHANGE_ME` with your local password and
use the same password in `.env`. If the password contains special characters,
account for URL encoding in `DATABASE_URL` and shell quoting rules.
These settings are intended for local development.

Wait for `accepting connections`:

```bash
docker exec crud-db pg_isready -U postgres -d crud_app
```

### Prisma

Generate the client, which is not stored in Git:

```bash
npx prisma generate
```

For a new, empty database, apply the existing migrations:

```bash
npx prisma migrate deploy
```

This command changes the database structure. For an existing database, check
its status first:

```bash
npx prisma migrate status
```

Do not run `prisma migrate reset` as part of regular startup.
After setup, follow the steps in “Regular startup”.

## Verify the application

In a separate terminal:

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/v1/users
curl http://localhost:4000/api/v1/courses
```

`/health` returns `{"status":"ok"}` and checks the HTTP server.
Requests to Users and Courses also access the database.
The `/users` and `/courses` pages are available in the browser.

Run the backend TypeScript check from the project root:

```bash
npm run typecheck
```

For the frontend:

```bash
cd web
npx tsc --noEmit --incremental false
```

The current root `tsconfig.json` does not restrict `include` to the backend.
The root check also picks up `web/` and may report errors because the frontend
and backend use different settings. The frontend check uses its own
`web/tsconfig.json`.

## Stop the application

Press `Ctrl+C` in both the frontend and backend terminals.
If you also need to stop the project database:

```bash
docker stop crud-db
```

Use `docker start crud-db` the next time you start the project.

## Before pushing to GitHub

Commit the source files, both `package.json` and `package-lock.json` files,
the Prisma schema and migrations, `.gitignore`, `.env.example`, and documentation.
The `.gitignore` rules exclude `.env`, `node_modules/`, `generated/prisma/`,
`.next/`, logs, database dumps, and local keys.

If `web/` contains its own `.git` directory, it is a separate repository.
To keep the entire project in one GitHub repository, first preserve that history
and decide how to combine the repositories. Simply adding a nested repository
may record only a commit reference instead of the frontend source files.

Before committing, check the following from the shared repository root:

```bash
git status --short
git check-ignore -v .env node_modules/ generated/prisma/ web/.next/
git ls-files -- .env ':(glob)**/.env' ':(glob)**/.env.*'
git diff --cached --stat
```

Among tracked environment files, only a safe `.env.example` should be included.
Adding a file to `.gitignore` does not remove it from earlier commits or stop Git
from tracking it if it was already added. If a real secret was committed, rotate
it and address the Git history separately.

Publishing source code on GitHub and exposing the API to the internet are
separate actions. The current CRUD is intended for local learning; authentication
and authorization are required before exposing the API publicly.
