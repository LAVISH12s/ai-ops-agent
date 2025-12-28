# Autonomous AI Ops Agent – Self-Healing Systems

## Architecture Overview ✅

- **Frontend**: React (Vite) + Tailwind. Displays live alerts, incidents, AI analysis, and approval UI. Connects over WebSocket for live updates.
- **Backend**: Node.js + Express + TypeScript. Handles alert ingestion, incident analysis, action approvals, and action execution. Uses WebSocket (ws) to broadcast events. Stores data in PostgreSQL.
- **AI**: GPT-5 (via OpenAI) wrapper. If `OPENAI_API_KEY` is missing, a deterministic simulator is used.
- **Observability/Alerts**: Datadog webhook ingestion endpoint (`POST /alerts`) and a local `/alerts/simulate` endpoint for testing.
- **Event bus**: In-memory EventEmitter simulating Kafka for reliability and ease of local setup.
- **Actions**: Realistic action executors include container restart (via Docker socket when available), scale (deployment table simulation), and rollback (simulated by version change).

---

## Project layout

```
/ai-ops-agent
  /frontend
  /backend
  docker-compose.yml
  README.md
```

---

## Environment variables

Copy `backend/.env.example` into `backend/.env` and set values as needed.
Important variables:
- `OPENAI_API_KEY` - (optional) OpenAI key to use GPT-5. If not set, local simulator used.
- `OPENROUTER_API_KEY` - (optional) API key for OpenRouter (OpenAI-compatible) as an alternative to OpenAI.
- `OPENAI_BASE_URL` - (optional) OpenAI-compatible base URL (default: `https://openrouter.ai/api/v1`).
- `DEFAULT_LLM` - (optional) default LLM id to use with OpenRouter (e.g., `openai/gpt-4o-mini`).
- `DATABASE_URL` - Postgres connection string
- `JWT_SECRET` - secret for admin JWTs
- `ADMIN_USER` / `ADMIN_PASS` - simple admin login for approval flow
- `DOCKER_SOCKET` - path to Docker socket (optional, default `/var/run/docker.sock`)

---

## Run locally (No Docker)

If you prefer to run everything locally (no Docker), and Postgres is already running on localhost:5432 and the database `ai_ops_agent` exists, you can start backend and frontend in two PowerShell windows automatically with the helper script:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1
```

Or use the new single-window supervisor (recommended for demos and judged runs):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local-supervisor.ps1
```

The supervisor runs both services in one terminal and prints timestamped, prefixed logs like:

[2025-12-27 15:00:00][BACKEND] Server listening on port 4000
[2025-12-27 15:00:01][FRONTEND] Vite dev server started

Features:
- Clean Ctrl+C shutdown
- Optional auto-restart on crash (config via env variables)
- Manual `restart all` command by typing into the terminal

Quick health checks:
- Backend: http://localhost:4000/health  → expected body: `{ "status": "ok" }`
- Frontend: http://localhost:5173

(If you still prefer Docker, use `docker compose up --build`.)

---

## Testing / Demo Scenario (Self-healing verification) ⚙️✅

1. Open the UI at http://localhost:5173
2. Click "Simulate Alert" — this hits `POST /alerts/simulate` which will create a Datadog-like alert
3. The backend analyzes the incident (calls GPT-5 or simulator), persists an incident, and broadcasts it over WebSocket
4. UI displays incident with AI explanation and suggested actions
5. Log in to the backend admin endpoint to get a token:

POST http://localhost:4000/auth/login  {"username":"admin","password":"password"}

6. Click Approve on a suggested action. The backend will execute the action (restart/scale/rollback) and return the result. All actions are recorded in `actions_log` table.

---

## Sample Datadog alert payload

See `sample_datadog_alert.json` for an example payload you can POST to `POST /alerts`.

---

## GPT-5 prompting rules

Use the following system prompt as a template for the model:

```
You are an AI Site Reliability Engineer. Never hallucinate data. Always explain your reasoning step-by-step. Provide output strictly as JSON matching the schema:
{"root_cause":string,"severity":"info|warning|critical","confidence":0.0-1.0,"suggested_actions":[{"id":string,"type":"scale|restart|rollback|other","description":string,"params":{}}]}
```

The backend sends this prompt along with logs and metrics context and strictly parses the JSON output. If `confidence` is below `MIN_CONFIDENCE` the system will not propose automatic actions.

---

## AI Integration Tests 🤖

A quick automated check is included to validate the GPT output/analysis and overall flow.

- Script: `scripts/test_ai_integration.js`
- Usage: Ensure services are running then run:

```bash
node scripts/test_ai_integration.js
```

This script will trigger a simulated alert, fetch the produced incident, and validate the AI's analysis against the JSON schema.

You can configure the minimum suggestion confidence with the `MIN_CONFIDENCE` environment variable (default 0.4).

---

## Notes & Safety 🔒

- The system will never auto-execute actions without explicit admin approval.
- All decisions and actions are logged for auditing.
- If external APIs are not available (OpenAI, Datadog), a simulator ensures the app remains functional.


---

What I implemented in the recent update:

- **UI polish & accessibility**: added ARIA labels, semantic roles, an Error Boundary, improved layout and responsive styles. ✅
- **Audit logs & executions**: backend `GET /incidents/:id/actions` and `GET /incidents/:id/executions` endpoints and frontend `ActionLog`/Executions view display the `actions_log` audit trail and `action_executions` lifecycle (started/finished/failed). ✅

- **Action retry/queue worker**: The backend runs a retry worker that will automatically re-run failed actions with exponential backoff. Configurable via environment variables:
  - `RETRY_BASE_MS` (default 60000)
  - `RETRY_MAX` (max retry attempts, default 3)
  - `RETRY_WORKER_INTERVAL_MS` (poll interval, default 30000)

Failed executions are retried until the retry limit is hit. All retry attempts are recorded in the audit logs and `action_executions` table.
- **Offline & error UX**: online/offline detection with an Offline banner and graceful error handling via `ErrorBoundary`. ✅
- **Frontend tests**: added unit tests (Vitest + Testing Library) for core components and sample tests in `frontend/src/tests`. ✅
- **CI**: added `.github/workflows/ci.yml` to run tests and a quick AI integration check. ✅
- **Production frontend build**: multi-stage Dockerfile + nginx config (`frontend/Dockerfile.prod`, `frontend/nginx.conf`) to serve optimized static assets. ✅

Next steps I completed:
- **Observability & Simulators**: Added Datadog simulator endpoints (see `/sim/datadog/...`), in-memory logs/metrics store, and a `scripts/simulate_datadog.js` helper. Incident analysis consumes those logs/metrics when available. ✅
- **Kafka Simulation**: simple `kafkaSim` wrapper around internal event bus for local testing. ✅
- **Playwright E2E**: added Playwright test `frontend/tests-e2e/flow.spec.ts` that exercises the simulate → analyze → approve → audit flow, and wired Playwright into CI. ✅

If you'd like, I can now:
- Add more Playwright tests (edge cases) and run Playwright in a matrix across browsers in CI, or
- Implement advanced observability hooks (Datadog API integration, historical metrics queries).
Which should I do next?

