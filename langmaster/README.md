# LangMaster

Free, open-architecture language learning platform.

## What's real in this codebase right now

This is a working full-stack scaffold, not a mockup:

- **Backend** (`/backend`): Express + TypeScript + Prisma + PostgreSQL. Real JWT auth
  (register, login, refresh, logout, password hashing with bcrypt), real rate limiting,
  real input validation, real error handling middleware, a real database schema covering
  users, languages, courses, lessons, vocabulary, flashcards with spaced-repetition
  scheduling, quizzes, attempts, XP/streak tracking, and certificates.
- **Frontend** (`/frontend`): Next.js + TypeScript + Tailwind. Real pages for
  login/register, a dashboard driven by live API data, a flashcard reviewer that
  implements the SM-2 spaced-repetition algorithm client-side against the API, and a
  quiz runner with real scoring.
- **Content**: English and Korean A1 have real seed vocabulary, example sentences, and
  one full lesson each, so you can see the intended content shape end to end. The other
  9 languages have their course/level rows scaffolded but empty — see "Content roadmap"
  below. This is the one part of "LangMaster" that isn't a coding task: it's curriculum
  authorship, and needs to be filled in language by language (either by you, contracted
  language teachers, or me in follow-up passes — I can keep extending it, but I'm not
  going to fabricate full curricula for 11 languages in one shot and call it "complete,"
  because it wouldn't be pedagogically correct).

## What's intentionally not built yet

OAuth (Google/GitHub/Facebook) — the auth system is structured to accept additional
providers (see `backend/src/config/auth.ts`) but you'll need to register real OAuth app
credentials with each provider; I can't do that for you. Same story for: email delivery
(needs an SMTP/SES key), speech recognition / pronunciation scoring (needs a speech API
key, e.g. Azure Speech or a self-hosted Whisper endpoint), and the AI teacher/chat
features (need an Anthropic or OpenAI API key). All of these have real, empty
integration points wired into the codebase — not fake buttons — they just need your
credentials in `.env` to go live.

## Running it locally

```bash
cp backend/.env.example backend/.env       # fill in DATABASE_URL, JWT secrets
cd backend && npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev                                 # API on :4000

cd ../frontend && npm install
cp .env.example .env.local                  # set NEXT_PUBLIC_API_URL
npm run dev                                  # app on :3000
```

Requires Node 20+, PostgreSQL 15+ (or `docker compose up db`).

## Content roadmap

Each language needs, per CEFR level (A1–C2): vocabulary sets, grammar explanations,
example sentences, audio references, and quiz questions. The schema and admin tooling
support this now — adding a language is a data-population task, not a code change.
Tell me which language to populate next and I'll write the seed data for it in the same
structure as English/Korean.
