# Lab Session 8 - Full-Stack Todo List

A full-stack Todo List application for Web Application Development and Security lab work.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Prisma + SQLite (local file)
- Auth.js/NextAuth (credentials login only)
- Zod validation
- bcrypt password hashing

## Features

- User registration with name/email/password
- Login with email/password
- Secure logout and protected dashboard route
- Todo CRUD (create/read/update/delete)
- User-scoped data access (users can only manage their own todos)
- Input validation and friendly error messages
- Filter (`All`, `Active`, `Completed`), search, sort
- Responsive UI for mobile and desktop

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Run Prisma migration (creates local SQLite DB at `prisma/dev.db`):

```bash
npm run prisma:migrate
npm run prisma:generate
```

3. Start app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Useful scripts

- `npm run dev` - start dev server
- `npm run lint` - run ESLint
- `npm run typecheck` - TypeScript check
- `npm run prisma:migrate` - run local migration
- `npm run prisma:studio` - open Prisma Studio

## Notes

- No environment variables are required for this local setup.
- Authentication is credentials-only (Google OAuth removed by request).
- No deployment configuration is included.
