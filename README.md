# Full-Stack User Authentication & AI Username Suggestion System

**Candidate Name:** Davis Judee Johney  
**Email:** johney.jacob@gmail.com  
**Phone:** +91 9424523229  
**Repository:** https://github.com/davisjjohney/nagaed-hurdle-task  

---

## Overview
A containerized full-stack web application built for the **NagaEd Software Developer Hurdle Task**, featuring end-to-end user registration, JWT authentication, protected profile retrieval, and AI-powered username generation via Groq LLM.

- **Node.js + Express + MySQL REST API (`backend/`):** User registration (`POST /api/register`), JWT login (`POST /api/login`), and protected profile retrieval (`GET /api/users/:id`) with `bcrypt` password hashing, `express-validator`, `helmet`, and parameterized SQL queries.
- **React + Vite Frontend (`frontend/`):** Responsive Register (with clickable AI username suggestion chips), Login, and JWT-authenticated Dashboard views served behind an unprivileged Nginx reverse proxy.
- **Python FastAPI AI Microservice (`ai-service/`):** AI username generator (`POST /api/suggest-username`) integrating the Groq SDK with Pydantic v2 validation, automatic active-model fallback, and OpenAPI `/docs`.
- **Docker Compose Orchestration (`docker-compose.yml`):** Multi-stage builds, non-root runtime users, health checks, isolated bridge networking (`nagaed-network`), and `.env` secret injection.

## System Architecture
See [`architecture.png`](./architecture.png) and [`architecture.pdf`](./architecture.pdf) in the repository root for the full container topology, port mappings, and internal network flows.

## Quick Start (Docker Compose)
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/davisjjohney/nagaed-hurdle-task.git](https://github.com/davisjjohney/nagaed-hurdle-task.git)
   cd nagaed-hurdle-task