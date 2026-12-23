# ClearClause — Demo Script

A ~5-minute guided walkthrough. Assumes the stack is running and seeded.

## Setup (one time)

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f infra/docker-compose.obs.yml up --build -d
docker compose exec backend alembic upgrade head
docker compose exec backend python scripts/seed.py
```

Open http://localhost:3000 and log in as **demo@example.com / supersecret1**.

## Walkthrough

1. **Landing** — lead with trust: the value proposition, the marked-up contract, how it
   works, and what the review can and can’t promise. Click **See a sample review** to show the
   findings experience without uploading anything.

2. **Upload (the centerpiece)** — from the workspace, drop a document (e.g. render any
   `sample-data/*.txt`, or use a real loan PDF). Click **Start review**
   and you're taken straight to the live processing view.

3. **Processing experience** — the stage list advances with the worker: Document received →
   Reading the pages → Identifying the document → Checking the clauses → Writing up the review.
   Each step maps to a real pipeline status, so a slow document visibly sits on the stage
   it is actually on. A failed run offers **Try again**, which re-runs the full analysis.

4. **Results** — the risk score and band, then every finding ranked by severity. Open one to
   see the exact wording beside *what it means · why it matters · what to do*. Switch to
   **Negotiate** for what to ask for, or **See it in the document** to open the original at
   the cited page.

5. **Money, dates and search** — **Money terms** and **Dates and periods** list what was
   extracted. Use **Search this review** —
   "deposit" or "late fee" — to pull matches from clauses, figures, dates and questions
   at once.

6. **PDF report** — click **Download report** for the purpose-built auditor-style PDF
   (cover, executive summary, clause analysis, cost impact, recommended actions, appendix).

7. **Observability** (the engineering story) — open Grafana at http://localhost:3001:
   - Request rate / latency / errors from the API `/metrics`
   - Worker logs streaming into Loki
   - A full distributed trace (API → Celery task → OCR/segmentation/detection/report spans)
     in Tempo. Pick a failed document and debug it from logs + traces alone.

## Talking points

- **Explainable, not a black box** — every finding cites the exact clause; no LLM verdicts.
- **Async by design** — upload returns instantly; the worker does the heavy lifting with
  retries and status tracking.
- **Production-shaped** — migrations, service/repository separation, JWT + rate limiting +
  log redaction, 38 tests, CI/CD, and full traces/metrics/logs.

## Reset

```bash
# remove demo documents from the workspace via the UI, or wipe everything:
docker compose down -v && docker compose up -d && docker compose exec backend alembic upgrade head
```
