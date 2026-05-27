# PT Edi Technical Test

## Overview

This repository contains a full‑stack web application built with **Node.js (Express) backend** and **React (Vite) frontend**. It provides:

- An admin panel for CRUD operations on candidate biodata.
- A candidate entry form for regular users.
- Real‑time connection health monitoring.

The UI follows a premium design with dark mode, glass‑morphism style, custom gradients, and smooth micro‑animations.

---

## Prerequisites

- **Node.js** (v18 or later) – includes npm.
- **Git** – to clone the repository.
- **Supabase** account (or any PostgreSQL instance) – used for the database.
- **Windows** (paths are based on Windows, but Linux/macOS works as well).

---

## Project Structure

```
technical-test-pt-edi/
│   README.md                     # <--- This file
│   .gitignore
│
├─ backend/                        # Express API
│   ├─ src/
│   │   ├─ index.js                # Server entry point
│   │   ├─ config/db.js            # DB connection
│   │   ├─ middleware/             # auth & admin guards
│   │   └─ controllers/            # business logic
│   └─ package.json
│
└─ frontend/                       # React + Vite UI
    ├─ src/
    │   ├─ components/            # AdminPanel, CandidateForm, AuthForm, …
    │   ├─ services/api.js         # Wrapper around Supabase REST endpoints
    │   ├─ App.jsx                 # Root component & view‑mode routing
    │   └─ index.css               # Global styling & premium UI tokens
    └─ package.json
```

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/technical-test-pt-edi.git
cd technical-test-pt-edi
```

### 2. Backend (Express)

```bash
cd backend
npm install               # installs express, pg, dotenv, cors, bcryptjs, jsonwebtoken, etc.
```

#### Environment variables

Create a `.env` file in `backend/` (copy from `.env.example` if present):

```
# .env – backend
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET=your_super_secret_key
```

> **Note**: Ensure the Supabase/PostgreSQL connection string is correct.

#### Run the backend

```bash
npm run dev                # starts the server with nodemon (hot‑reload)
```

The API will be available at `http://localhost:5000/api/...`.

---

### 3. Frontend (React + Vite)

```bash
cd ../frontend
npm install               # installs react, vite, axios, etc.
```

#### Environment variables

Create a `.env` file in `frontend/` (copy from `.env.example` if present):

```
VITE_API_BASE_URL=http://localhost:5000/api
```

> The Vite dev server proxies requests to the backend defined above.

#### Run the frontend

```bash
npm run dev                # starts Vite on http://localhost:5173
```

Open the URL in a browser. The app will:

- Show the **Auth** page if no token is stored.
- After login, redirect **admin** users to the **Admin Panel** and regular users to the **Biodata entry** page.

---

## Development Workflow

1. **Make changes** in `frontend/src/components` or `backend/src`.
2. **Hot‑reload**: Both servers watch files – you see updates instantly.
3. **Database migrations** (Supabase): Use the Supabase dashboard or run SQL scripts located in `backend/migrations/`.
4. **Testing**: Use Postman or curl to hit endpoints:
   ```bash
   curl -X GET $VITE_API_BASE_URL/health
   ```
5. **Lint & format**: Run `npm run lint` (if configured) to keep code style consistent.

---

## Production Build (optional)

### Frontend

```bash
npm run build               # creates a static bundle in ./dist
```

Serve the `dist/` folder with any static file server (e.g., `serve`, Nginx).

### Backend

Compile with Babel or run directly with Node:

```bash
npm start                  # uses the compiled entry point
```

Make sure environment variables point to the production database and that `NODE_ENV=production` is set.

---

## Troubleshooting

- **“Parsing error: let is reserved”** – Ensure you are using a recent version of Babel/ESLint that supports the `let` keyword. The project already ships with a compatible config.
- **CORS errors** – Verify the `cors` middleware in `backend/src/index.js` allows the Vite dev origin (`http://localhost:5173`).
- **Database connection** – Double‑check `DATABASE_URL` and that the Supabase service is reachable.

---

## License

This project is for technical‑test purposes and may be used freely for evaluation.

---

_Happy coding! 🎉_
