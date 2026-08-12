# Animora Client

Next.js (App Router) frontend for the Animora animation course marketplace.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

Point the API CORS at this origin — in `server/.env`:

```env
CLIENT_URL=http://localhost:3000
```

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base including `/api`, e.g. `http://localhost:5000/api` or your Render URL |

## Features

- Landing hero branded **Animora**
- Auth: register / login (JWT in `localStorage`)
- Courses, categories, reviews, enrollments CRUD wired to the Express API
- Mutations update local state immediately (list refresh without full reload)
