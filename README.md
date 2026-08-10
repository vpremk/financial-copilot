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

1. Install dependencies:

```bash
npm install
```

2. Copy environment config:

```bash
cp .env.example .env
```

3. Start PostgreSQL locally:

```bash
docker compose up -d
```

If Docker is not available, run PostgreSQL another way and update `DATABASE_URL` in `.env` to match your local instance.

4. Generate Prisma client and migrate the schema:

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

## API endpoints

- `GET /health`
- `GET /profile`
- `GET /chat`
- `POST /chat`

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