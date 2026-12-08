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
```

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
```

### Step 2: Configure Environment Variables
Copy the root `.env.example` template to `.env`:
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```

Open `.env` in any text editor and set your values:
```env
# MySQL Database Configuration
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=nagaed_auth

# Node.js Auth Backend Configuration
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=1d

# FastAPI Groq Microservice Configuration
GROQ_API_KEY=gsk_your_actual_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

### Step 3: Build and Start All Containers
Run Docker Compose in detached mode to build the multi-stage images and start all 4 services:
```bash
docker compose up --build -d
```
*(Note for Windows PowerShell users: If `docker` is not recognized in a new terminal session, add Docker's binary path first with `$env:Path += ";C:\Program Files\Docker\Docker\resources\bin"`.)*

### Step 4: Verify Container Health
Wait ~15–20 seconds for MySQL initialization and health checks to complete, then check container status:
```bash
docker compose ps
```
Confirm all four containers show **`Up (healthy)`**:
- `nagaed-mysql-db` (`3306/tcp` internal only)
- `nagaed-node-backend` (`0.0.0.0:5000->5000/tcp`)
- `nagaed-fastapi-ai` (`0.0.0.0:8000->8000/tcp`)
- `nagaed-react-frontend` (`0.0.0.0:80->8080/tcp`)

### Step 5: Test the Running Application
1. **Open the Web App:** Navigate to **http://localhost** in your browser.
2. **Generate AI Usernames:** Click **Register**, enter interests (e.g., `cloud computing, coffee, hiking`), and click **Suggest** to populate 3 clickable username chips from Groq.
3. **Register & Log In:** Complete the registration form, log in with your credentials, and verify your profile loads on the protected Dashboard.
4. **Inspect API Endpoints Directly:**
   - **Backend Health:** http://localhost:5000/health
   - **FastAPI Interactive Swagger UI:** http://localhost:8000/docs

### Stopping & Cleaning Up Containers
- **Stop all services (keep database data):**
  ```bash
  docker compose down
  ```
- **Stop all services and delete database volume:**
  ```bash
  docker compose down -v
  ```

---

## 6. Full Setup Instructions — Manual Local Development (Without Docker)

If you want to run each microservice directly on your host machine:

### Step 1: Create the MySQL Database
Start MySQL 8.0 locally and create the `nagaed_auth` database:
```sql
CREATE DATABASE IF NOT EXISTS nagaed_auth;
```
*(The Node.js backend automatically creates the `users` table with `id`, `username`, `email`, `password_hash`, `address`, and `created_at` on first boot.)*

### Step 2: Configure & Start the Node.js Backend (`http://localhost:5000`)
```bash
cd backend
cp .env.example .env
```
Update `backend/.env` with your local MySQL credentials (`DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD`, `DB_NAME=nagaed_auth`, `JWT_SECRET`), then install dependencies and start the server:
```bash
npm install
npm run dev
```

### Step 3: Configure & Start the FastAPI AI Microservice (`http://localhost:8000`)
Open a second terminal:
```bash
cd ai-service
python -m venv venv
```
Activate the virtual environment:
- **Windows PowerShell:** `.\venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source venv/bin/activate`

Install packages, configure `.env` with your `GROQ_API_KEY`, and start Uvicorn:
```bash
pip install -r requirements.txt
cp .env.example .env
# Edit ai-service/.env and set GROQ_API_KEY=gsk_...
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Step 4: Configure & Start the React Frontend (`http://localhost:5173`)
Open a third terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## 7. Environment Variables Reference

| Variable | Used By | Default | Description |
| :--- | :--- | :--- | :--- |
| `MYSQL_ROOT_PASSWORD` | `db`, `backend` | `rootpassword` | Root password for MySQL 8.0 |
| `MYSQL_DATABASE` | `db`, `backend` | `nagaed_auth` | MySQL database name |
| `JWT_SECRET` | `backend` | — | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | `backend` | `1d` | JWT expiration duration |
| `GROQ_API_KEY` | `ai-service` | — | API key from [console.groq.com](https://console.groq.com) |
| `GROQ_MODEL` | `ai-service` | `openai/gpt-oss-20b` | Preferred Groq chat model ID (auto-falls back if unavailable) |

---

## 8. API Endpoints Reference

| Service | Method | Endpoint | Auth Required | Request Payload / Headers |
| :--- | :--- | :--- | :--- | :--- |
| `backend` | `GET` | `/health` | No | Returns `200 OK` service status |
| `backend` | `POST` | `/api/register` | No | JSON: `{ "username", "email", "password", "address" }` |
| `backend` | `POST` | `/api/login` | No | JSON: `{ "email", "password" }` → returns `token` & `user` |
| `backend` | `GET` | `/api/users/:id` | Yes | Header: `Authorization: Bearer <token>` |
| `ai-service` | `GET` | `/health` | No | Returns `200 OK` service status |
| `ai-service` | `POST` | `/api/suggest-username` | No | JSON: `{ "interests": "cloud computing, coffee, hiking" }` |

---

## 9. Troubleshooting
- **Port `80`, `5000`, or `8000` already in use:** Stop any local Node, Uvicorn, or web server processes running on those ports before executing `docker compose up --build -d`.
- **`GROQ_API_KEY is not configured` or `502 Bad Gateway` on username suggestion:** Ensure `.env` exists in the repository root with a valid `GROQ_API_KEY`, then recreate the AI container with `docker compose up -d ai-service`.
- **Viewing container logs for debugging:** Run `docker compose logs -f backend` or `docker compose logs -f ai-service` to inspect real-time logs.