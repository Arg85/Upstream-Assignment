# Risk Analysis Dashboard (MERN)

Rule‑based risk scoring per task + optional AI rationale, built with Node.js, MongoDB, and React.

## Features
- Deterministic, rule-based risk score (0–100) per task (deps, days until due, status)
- Dashboard: Top 5 riskiest tasks (bar chart) + textual rationale per task
- Optional AI rationale via OpenAI Chat Completions (degrades gracefully)
- CRUD endpoints for tasks
- Simple seeding script

## Stack
- **Server:** Node.js, Express, Mongoose
- **Client:** React (Vite), Recharts

---

## Quick Start

### 1) Server
```bash
cd server
cp .env.sample .env
# Edit .env if needed (Mongo URI, CORS origins, optional OPENAI_API_KEY)
npm install
npm run seed       # optional: adds sample tasks
npm run dev
```

The server runs on `http://localhost:5000` with API base `http://localhost:5000/api`.

### 2) Client
```bash
cd ../client
cp .env.sample .env   # optional; defaults to http://localhost:5000/api
npm install
npm run dev
```
Open the URL Vite prints (default `http://localhost:5173`).

---

## API
- `GET /api/tasks` — list tasks (risk recomputed; rationale generated)
- `POST /api/tasks` — create task (`{ title, dueDate, dependencies[], status }`)
- `PATCH /api/tasks/:id` — update a task
- `DELETE /api/tasks/:id` — delete a task

### Task Schema
```ts
{
  title: string;
  dueDate: ISODate;
  dependencies: string[];
  status: 'pending' | 'in-progress' | 'done';
  riskScore: number;        // computed
  riskRationale: string;    // AI-backed or rule-based
}
```

---

## AI Rationale
- Put your OpenAI key in `server/.env` as `OPENAI_API_KEY`.
- Optional `AI_MODEL` (default `gpt-4o-mini`).
- If no key is provided or API fails, the server generates a rule-based rationale.

---

## Notes
- Update `CORS_ORIGINS` in `server/.env` (e.g., `http://localhost:5173,http://localhost:3000`).
- Risk weights live in `server/src/utils/riskCalculator.js` — tweak freely.
- The client reads `VITE_API_URL` from `.env` (defaults to `http://localhost:5000/api`).

---

## Scripts
**Server**
- `npm run dev` — start with file watching
- `npm run start` — start without watching
- `npm run seed` — seed DB with sample tasks

**Client**
- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview production build
