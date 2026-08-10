# financial-scenario-copilot

Financial co-pilot chatbot POC for personal finance scenario planning.

## Overview

This project is a minimal proof of concept for a financial co-pilot assistant that helps users reason about their financial situation using structured inputs and deterministic planning logic. The MVP focuses on a simple scenario dashboard and backend foundation for future conversational finance guidance.

## Features in this MVP

- Next.js + TypeScript + Tailwind frontend
- NestJS + TypeScript API
- PostgreSQL + Prisma data model
- Shared deterministic financial calculations
- Simple personal finance dashboard for:
  - annual income
  - savings
  - retirement balance
  - mortgage balance
  - mortgage interest rate
  - mortgage remaining years
- Net worth and mortgage payment calculations

## Stack

- Next.js 14
- NestJS 10
- Prisma 5
- PostgreSQL 15
- TypeScript
- Tailwind CSS
- Vitest for unit tests

## Repo structure

```text
financial-scenario-copilot/
├── apps/
│   ├── api/
│   └── web/
├── packages/
│   └── financial-engine/
├── .env.example
├── docker-compose.yml
├── package.json
├── tsconfig.base.json
└── README.md
```

## Local setup

1. Install dependencies from the repo root:

```bash
npm install
```

2. Set local environment variables:

Create a root `.env` file (or use the existing `.env.example` as a template):

```bash
cp .env.example .env
```

Use:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_copilot?schema=public"
OPENAI_API_KEY="your-openai-api-key"
```

3. Start PostgreSQL:

```bash
docker compose up -d
```

4. Generate Prisma client and apply schema migration:

```bash
npm --workspace apps/api run prisma:generate
npm --workspace apps/api run prisma:migrate
```

## Run locally

Start the API:

```bash
npm --workspace apps/api run start:dev
```

Start the web app:

```bash
npm --workspace apps/web run dev
```

Then open:

- Frontend: http://localhost:3000
- API health: http://localhost:3001/health

Optional validation commands:

```bash
npm --workspace financial-engine test
npm --workspace apps/api run build
npm --workspace apps/web run build
```

## API endpoints

- `GET /health`
- `GET /profile`
- `GET /chat`
- `POST /chat`

### Example chat request

```bash
curl -X POST http://localhost:3001/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Should I pay down my mortgage or save more for retirement?",
    "profile": {
      "annualIncome": 150000,
      "savings": 45000,
      "retirementBalance": 350000,
      "mortgageBalance": 220000,
      "mortgageInterestRate": 6.2,
      "mortgageRemainingYears": 22
    }
  }'
```

## Shared finance logic

The package `financial-engine` includes:

- `calculateMortgagePayment()`
- `calculateNetWorth()`

Unit tests live in:

- `packages/financial-engine/src/index.test.ts`

Run them with:

```bash
npm --workspace financial-engine test
```

## Notes

This is intentionally a minimal MVP and does not include:

- AI integration
- Authentication
- AWS deployment
- extra libraries beyond the requested stack

## Recommended next step

Add a real persisted profile flow and then integrate OpenAI-powered chat to turn this into a true financial co-pilot assistant.

## Architecture

The system is intentionally small and layered to keep the MVP explainable in an interview:

- `apps/web` renders the scenario dashboard and chat experience.
- `apps/api` exposes the HTTP API and orchestrates OpenAI model calls.
- `packages/financial-engine` holds deterministic financial logic.
- Prisma mediates access to the PostgreSQL database.

See the architecture and workflow diagram here:

- `docs/architecture/financial-copilot-architecture.drawio`

You can open it in draw.io or any compatible diagram editor.

## System diagram

```mermaid
flowchart LR
    U[User / Analyst] --> W[Next.js Web App\napps/web]
    W -->|POST /chat\nprofile + question| A[NestJS API\napps/api]
    A -->|tool call| E[financial-engine\ncalculateNetWorth()\ncalculateMortgagePayment()]
    A -->|Prisma queries| P[(PostgreSQL\nFinancialProfile)]
    A -->|OpenAI API call| O[OpenAI Chat Model]
    O -->|structured JSON| A
    A -->|response| W
    W -->|display reasoning + numbers| U
```

## Production recommendations

For a productionized version of this co-pilot, I would recommend:

- Keep the same core architecture: Next.js frontend, NestJS API, Prisma + Postgres, and a small shared finance logic package.
- Move environment configuration to managed hosting and secret stores, not local `.env` files.
- Use a managed Postgres service instead of local Docker for reliability and observability.
- Add CI/CD with linting, unit tests, build validation, and smoke tests before deployment.
- Add structured logging and request tracing in the NestJS API to support debugging and monitoring.
- Introduce a lightweight profile persistence flow so user data is stored and retrieved predictably.
- Keep deterministic financial calculations in the shared package and treat them as the source of truth for model-assisted recommendations.
- Add isolated prompt/versioning and response validation guardrails so the AI layer cannot drift from the numerical model outputs.
- Use rate limiting and request quotas for the OpenAI integration.
- Add health checks, metrics, and an operational dashboard for uptime and latency.

This keeps the system simple, explainable, and production-credible without over-engineering the MVP.