# Habit Tracker with Streaks

A fullstack habit tracking application where users define habits, check in daily, and track consecutive streaks based on their local timezone.

## Tech Stack

- **Frontend:** React 19, React Router, Axios, Vite
- **Backend:** Node.js, Express
- **Database:** SQLite (via Prisma ORM)
- **Auth:** JWT + bcryptjs
- **Timezone logic:** Luxon (IANA timezone support)

## Features

- Register and log in with an assigned IANA timezone (e.g. `Asia/Kolkata`)
- Create habits and log daily check-ins
- Backfill missed past dates
- Streak calculation based strictly on the user's local calendar day — not elapsed hours
- Blocks future date check-ins with a clear error
- Blocks duplicate check-ins for the same local day
- Secure password hashing with bcrypt

## Project Structure

```
├── client/          # React frontend (Vite)
│   └── src/
│       ├── pages/   # Login, Register, Dashboard
│       ├── components/  # HabitCard, AddHabitModal
│       └── api.js   # Axios instance with JWT interceptor
│
└── server/          # Express backend
    ├── prisma/      # Schema + SQLite database + migrations
    └── src/
        ├── routes/  # auth.js, habits.js
        ├── middleware/  # auth.js (JWT verification)
        └── lib/     # prisma.js, timezone.js (streak logic)
```

## Setup & Running Locally

### Prerequisites
- Node.js 18+
- npm

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd burdenoff-habit-tracker
```

### 2. Setup the server

```bash
cd server
npm install
npx prisma generate
npm run dev
```

Server runs on `http://localhost:3000`

### 3. Setup the client (new terminal)

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173`

### 4. Open the app

Go to `http://localhost:5173` in your browser.

## Environment Variables

The server uses a `.env` file. A `.env.example` is provided:

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret_here"
PORT=3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register with email, password, timezone |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/habits` | List all habits with streak data |
| POST | `/api/habits` | Create a habit |
| DELETE | `/api/habits/:id` | Delete a habit |
| POST | `/api/habits/:id/checkin` | Log a check-in (today or past date) |
| GET | `/api/habits/:id/checkins` | Get all check-in dates |

## Key Design Decisions

### Timezone-aware streak logic

All check-ins store a `localDate` string (`YYYY-MM-DD`) representing the user's local calendar day — never a UTC timestamp. This means:

- A user in `Asia/Kolkata` checking in at 11pm IST logs `2026-08-25`, not the UTC date `2026-08-25` which may differ
- Streak calculation uses day-difference math (not hour math) so crossing midnight doesn't break streaks
- "Today" is always computed fresh from the user's IANA timezone on every request

### Streak calculation

- **Current streak:** counts consecutive days ending on today or yesterday. If the last check-in was 2+ days ago, streak resets to 0
- **Longest streak:** the longest consecutive run across all check-ins ever

### Backfilling

Users can log past dates they missed. The same validation applies — no future dates, no duplicates. This allows streaks to be accurately rebuilt.

### Security

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens expire in 7 days
- All habit routes require a valid JWT
- Users can only access their own habits (userId scoped queries)


## Submission Notes

Built with React, Node.js, Express, Prisma (SQLite), JWT, and Luxon for timezone handling.
