# Full-Stack User Authentication & AI Username Suggestion System

**Candidate Name:** Davis Judee Johney  
**Email:** johney.jacob@gmail.com  
**Phone:** +91 9424523229  
**GitHub Repository:** https://github.com/davisjjohney/nagaed-hurdle-task  

---

## 1. Project Overview
This repository implements a containerized full-stack user registration and authentication system with an integrated AI username generator, built for the **NagaEd Software Developer Hurdle Task**.

### Core Services
1. **`frontend` (React + Vite + Nginx):** Single-page web application providing user registration (with interactive AI username suggestion chips), login, and a JWT-authenticated dashboard, served behind an unprivileged Nginx reverse proxy on port `80`.
2. **`backend` (Node.js + Express + MySQL2):** RESTful authentication API (`POST /api/register`, `POST /api/login`, `GET /api/users/:id`) featuring `bcrypt` password hashing, JWT token generation/verification, `express-validator` input validation, `helmet` security headers, and automatic MySQL table creation on startup.
3. **`ai-service` (Python 3.12 + FastAPI + Groq SDK):** AI microservice (`POST /api/suggest-username`) that accepts a user's interests, validates input via Pydantic v2, queries the Groq LLM API (with automatic active-model fallback), and returns 3 sanitized, database-safe username suggestions.
4. **`db` (MySQL 8.0):** Isolated relational database persisted via a Docker named volume (`mysql_data`), accessible exclusively inside the internal Docker bridge network (`nagaed-network`).

---

## 2. System Architecture
The full system topology, container port mappings, and inter-service communication flows are included in the repository root:
- **PNG Architecture Diagram:** [`architecture.png`](./architecture.png)
- **PDF Architecture Diagram:** [`architecture.pdf`](./architecture.pdf)

### Communication Flow
- **Client Browser → `frontend` (`http://localhost:80`):** Serves static React assets and proxies API requests internally so no cross-origin configuration is required in production.
- **`frontend` → `backend` (`http://backend:5000/api/*`):** Proxies `/api/register`, `/api/login`, and `/api/users/:id`.
- **`frontend` → `ai-service` (`http://ai-service:8000/api/suggest-username`):** Proxies AI username generation requests.
- **`backend` → `db` (`db:3306`):** Executes parameterized SQL queries over the internal Docker bridge network (`3306` is not exposed to the host).
- **`ai-service` → Groq Cloud API (`HTTPS :443`):** Authenticates with `GROQ_API_KEY` to generate 3 username suggestions.

---

## 3. Repository Structure

```text
nagaed-hurdle-task/
├── backend/                          # Task 1: Node.js + Express + MySQL REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MySQL2 connection pool, retry logic & auto table bootstrap
│   │   ├── controllers/
│   │   │   └── auth.controller.js    # HTTP handlers for /register, /login, and /users/:id
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js    # Bearer JWT verification guard
│   │   │   └── error.middleware.js   # Centralized Express error & 404 formatting
│   │   ├── routes/
│   │   │   └── auth.routes.js        # Route definitions & express-validator rules
│   │   ├── services/
│   │   │   └── auth.service.js       # bcrypt hashing, JWT signing & parameterized SQL queries
│   │   └── server.js                 # Express app setup (helmet, cors, JSON parser, /health)
│   ├── Dockerfile                    # Multi-stage non-root Node.js 20 Alpine build
│   ├── .dockerignore                 # Excludes node_modules & local .env from build context
│   ├── .env.example                  # Backend environment variable template
│   └── package.json                  # Node.js dependencies and start/dev scripts
│
├── frontend/                         # Task 2: React (Vite) SPA + Nginx Reverse Proxy
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Register.jsx          # Registration form + interactive AI username generator
│   │   │   ├── Login.jsx             # User login form & JWT storage
│   │   │   └── Dashboard.jsx         # Protected user profile view & logout
│   │   ├── services/
│   │   │   └── api.js                # Abstracted fetch client for Auth & AI microservices
│   │   ├── App.jsx                   # Client-side view routing & auth state management
│   │   ├── App.css                   # Responsive component & layout styling
│   │   └── main.jsx                  # React DOM entry point
│   ├── index.html                    # Root HTML entry template
│   ├── vite.config.js                # Vite dev server & build configuration
│   ├── nginx.conf                    # Reverse proxy (/api/* -> backend, /api/suggest-username -> ai-service)
│   ├── Dockerfile                    # Multi-stage Vite build + nginx-unprivileged:alpine runtime
│   ├── .dockerignore                 # Excludes node_modules, dist & local .env
│   ├── .env.example                  # Frontend environment variable template
│   └── package.json                  # React & Vite dependencies
│
├── ai-service/                       # Task 3: Python FastAPI + Groq LLM Microservice
│   ├── app/
│   │   ├── __init__.py               # Python package marker
│   │   └── main.py                   # FastAPI app, Pydantic v2 schemas, Groq client & sanitization
│   ├── Dockerfile                    # Multi-stage Python 3.12 wheel build + non-root runtime
│   ├── .dockerignore                 # Excludes venv, __pycache__ & local .env
│   ├── .env.example                  # AI service environment variable template
│   └── requirements.txt              # FastAPI, Uvicorn, Groq SDK & Pydantic dependencies
│
├── docker-compose.yml                # Task 4: 4-service orchestration, healthchecks & bridge network
├── .env.example                      # Root Docker Compose environment variable template
├── .gitignore                        # Prevents committing .env secrets, node_modules, venv & dist
├── architecture.png                  # One-page system architecture diagram (PNG)
├── architecture.pdf                  # One-page system architecture diagram (PDF)
└── README.md                         # Candidate details, architecture & full setup guide

---

## 4. Prerequisites
### Option A: Docker Compose Setup (Recommended)
- **Docker Desktop** (Engine 24+ and Docker Compose v2+) running on Windows, macOS, or Linux.
- A free **Groq API Key** from [console.groq.com](https://console.groq.com).

### Option B: Manual Local Setup (Without Docker)
- **Node.js** v20+ and `npm`
- **Python** 3.11+ and `pip`
- **MySQL Server** 8.0+ running locally on port `3306`

---

## 5. Full Setup Instructions — Docker Compose (Recommended)

### Step 1: Clone the Repository
```bash
git clone [https://github.com/davisjjohney/nagaed-hurdle-task.git](https://github.com/davisjjohney/nagaed-hurdle-task.git)
cd nagaed-hurdle-task