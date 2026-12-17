# Dejavu AI

**Institutional deal memory for B2B sales teams — powered by Hindsight Cloud, FastAPI, Groq, and React.**

Dejavu AI helps sales reps take over accounts seamlessly, benchmark discount requests against real historical outcomes, detect deal risks early, and feed every closed deal's lesson back into shared team memory.

[![Live Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=flat-square&logo=render&logoColor=white)](https://dejavu-ai-6br4.onrender.com/health)
[![Memory](https://img.shields.io/badge/Memory-Hindsight%20Cloud-6C5CE7?style=flat-square)](https://api.hindsight.ai)
[![Inference](https://img.shields.io/badge/LLM-Groq-F55036?style=flat-square)](https://groq.com)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](frontend/)

---

## The Problem

When a sales rep inherits an account or faces a 20% discount request against a competitor, critical context is scattered across old call notes, lost-deal postmortems, and tribal knowledge:
- **Context loss on handovers:** New reps miss prior promises, stakeholder concerns, and open follow-ups.
- **Blind discounting:** Reps concede margin without knowing what discount bands actually won or lost similar deals.
- **Repeated mistakes:** Post-mortem lessons stay buried instead of warning the next rep in real time.

## The Solution

Dejavu AI pairs **Hindsight Cloud** persistent memory with **Groq** structured JSON inference and strict **citation guardrails**:
1. **Account Brief (`POST /brief`):** Recalls account-tagged memories and handovers to summarize stakeholders, promises, objections, and open follow-ups.
2. **Deal Advisor (`POST /advise`):** Compares **Memory OFF** (generic LLM advice) vs. **Memory ON** (grounded in recalled wins, losses, and close lessons with verifiable `deal_id` citations).
3. **Risk Intelligence (`POST /risk`):** Benchmarks engagement depth (contact count, economic buyer presence) and discount asks against recalled industry losses.
4. **Close & Learn (`POST /close`):** Distills a new closed deal's outcome into an actionable lesson and retains it in Hindsight so future reps immediately benefit.

![Deal Advisor showing the Acme recommendation and recalled evidence](docs/advisor.png)

---

## Production Architecture

![Dejavu AI — Production System Architecture](docs/architecture.jpg)

### How the Stack Connects
1. **Client & Frontend (`frontend/`):** React + Vite SPA hosted on Vercel (with Firebase Auth for the live workspace and a zero-backend **Story Mode / Demo** for instant exploration).
2. **API & Orchestration (`backend/` on Render):** FastAPI (`uvicorn backend.main:app`) validates requests via Pydantic (`main.py`), coordinates memory retrieval and citation guardrails (`orchestrator.py`), and falls back to `backend/cache/demo.json` for cached Acme snapshots if live providers are unavailable.
3. **Persistent Memory Layer (`backend/memory.py` → Hindsight Cloud):** Connects to `https://api.hindsight.ai` (`BANK_ID=sales-team`) via `hindsight-client==1.3.2`:
   - **Read (`/advise`, `/brief`, `/risk`):** Calls `client.recall()` with `tags_match="all_strict"`, `max_tokens=4000`, and `include_chunks=True` across tags like `industry:`, `competitor:`, `account:`, `outcome:lost`, and `record:close`.
   - **Write (`/close`):** Calls `client.retain()` with a `D-<uuid>` document ID and `record:close` tags to persist the deal facts and AI-distilled lesson.
4. **Inference Layer (`backend/llm.py` → Groq):** Runs structured JSON prompts (`prompts.py`) on `openai/gpt-oss-120b` (with automatic retry and `qwen/qwen3-32b` fallback) and validates outputs against strict Pydantic schemas (`Answer`, `Brief`, `Risk`).

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React, Vite, Firebase Auth | Interactive workspace, Memory ON/OFF diffing, Story mode |
| **Backend API** | FastAPI, Uvicorn, Pydantic | Request/response validation, citation guardrails, CORS |
| **Memory** | Hindsight Cloud (`hindsight-client`) | Semantic + strict tag-filtered recall & persistent retain |
| **LLM Inference** | Groq (`openai/gpt-oss-120b`, `qwen/qwen3-32b`) | Structured JSON advice, briefs, risk checks, and lessons |
| **Hosting** | Render (Backend) & Vercel (Frontend) | Production API + SPA deployment |
| **Testing** | Pytest | Offline unit & workflow verification with provider doubles |

---

## API Endpoints

Live backend health check: [`https://dejavu-ai-6br4.onrender.com/health`](https://dejavu-ai-6br4.onrender.com/health)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check (`{"ok": true}`) |
| `POST` | `/advise` | Generates discount band, concessions, and cited evidence (`memory_on`: `true`/`false`) |
| `POST` | `/brief` | Summarizes account handover, stakeholders, promises, and follow-ups |
| `POST` | `/risk` | Evaluates deal risk level against recalled industry losses |
| `POST` | `/close` | Generates a close lesson and retains the deal + lesson into Hindsight |

---

## Try the Demo (Zero Setup)

Choose **Explore interactive demo** and **Start guided demo** to follow Priya through Acme’s handover, advice, a memory comparison and a confirmed close. The role picker also offers independent exploration. All requests use FastAPI. Guided closes write to the separate `<BANK_ID>-walkthrough` bank with a per-session tag. Memory Explorer searches those tagged records. Only progress flags and random identifiers are stored in session storage. Reloading clears displayed answers, which you can request again. Restarting opens a fresh demo session.

```sh
npm ci --prefix frontend
npm run dev --prefix frontend
```

---

## Run Locally (Full Stack)

### 1. Prerequisites & Setup
Requires **Python 3.12+**, **Node 24.12+**, and **npm**.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci --prefix frontend
npm install --global firebase-tools@16
cp -n .env.example .env
```

Add your `HINDSIGHT_API_KEY` and `GROQ_API_KEY` to `.env` (leave `HINDSIGHT_BASE_URL=https://api.hindsight.ai` and `BANK_ID=sales-team` as defaults, or use an empty bank for a clean learning loop).

### 2. Start Backend, Seed Memory & Run Frontend
Run these in separate terminals:

```sh
# Terminal 1: Start FastAPI backend
.venv/bin/uvicorn backend.main:app --port 8011

# Terminal 2: Seed 45 synthetic deals + Acme handover into Hindsight
.venv/bin/python scripts/seed.py

# Terminal 3: Start Frontend with local Firebase Auth emulator
firebase emulators:exec --config frontend/firebase.json --only auth --project demo-dejavu "npm run dev --prefix frontend"
```

- Open `http://localhost:5173`, visit `/signup`, and create a disposable emulator account.
- Inspect FastAPI Swagger docs at `http://127.0.0.1:8011/docs`.
- To refresh only the handover document in an already-seeded bank, run `.venv/bin/python scripts/seed.py --handover-only`.

---

## Demo Walkthrough

1. **Accounts:** Prepare the **Acme Payments** brief—review Rahul's June price review and the CFO's security concern.
2. **Deal Advisor:** Enter `fintech`, `$60,000`, `Nimbus`, and a `20%` discount ask. Run with **Memory OFF**, then **Memory ON**, and compare cited records in **Memory Explorer**.
3. **Risk Intelligence:** Enter `1` contact and leave **Economic Buyer** unchecked to inspect recalled loss patterns and the next best action.
4. **Close & Learn:** Record **Orbit Finance** as a fintech loss to **Nimbus** at `19%` with `1` contact. Save to retain the lesson, then re-run **Deal Advisor** for Acme with **Memory ON** to see the newly retained lesson cited immediately.

---

## Holdout Backtest

> **Simulated on synthetic data. Illustrative, not causal.**

Run `.venv/bin/python scripts/backtest.py` against the seeded bank to evaluate 15 holdout deals at a fixed 20% ask (withholding final discounts, outcomes, concessions, notes, and reasons, and rejecting holdout citations). Results are written to [`docs/backtest.json`](docs/backtest.json).

| Recorded Comparison | Result |
|---|---:|
| Wins where the entire recommended band was below the actual discount | 3 of 7 |
| Losses where the band lay entirely outside the observed loss interquartile range (4.75–9.25%) | 6 of 8 |
| Mean actual discount minus band maximum on wins (including negative differences) | 0.0 percentage points |

---

## Verification & Deployment

### Local Tests & Build
```sh
.venv/bin/python -m pytest -v
npm run build --prefix frontend
```

### Render (Backend)
- **Root Directory:** *(repo root)*
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health`
- **Env Vars:** `HINDSIGHT_API_KEY`, `HINDSIGHT_BASE_URL`, `GROQ_API_KEY`, `BANK_ID` (optional: `CORS_ORIGINS`)

### Vercel (Frontend)
- Set `frontend` as the Root Directory (allow access to source files outside `frontend` for shared demo data/charts).
- Set `VITE_API_BASE=https://dejavu-ai-6br4.onrender.com` (or configure an `/api/*` rewrite).
- Optionally set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` for live Firebase Email/Password auth. To show Google sign-in, enable Google in Firebase Authentication, authorize the deployed domain, set `VITE_GOOGLE_SIGN_IN=true`, and rebuild. Demo accounts require none of these settings.

---

## Limitations & Credits

- **Synthetic Data & Auth Scope:** Built for hackathon demonstration with synthetic deal data; FastAPI endpoints share a single bank without per-user backend auth tokens.
- **Author:** [gdhanushkumar07](https://github.com/gdhanushkumar07) · [Repository](https://github.com/gdhanushkumar07/dejavu-ai) · [Project Plan](PROJECT_PLAN.md) · [Synthetic Patterns](data/PATTERNS.md)
- **UI & Auth Scaffolding:** Public layout, motion, theme, and Firebase flow adapted from [Tripzy](https://github.com/gdhanushkumar07/Tripzy).
