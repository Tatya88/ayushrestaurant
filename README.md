
# EBIZ RestaurantOS

A modern restaurant POS and management platform.

## Technology Stack

- Frontend: React, TypeScript
- Backend: NestJS
- Database: PostgreSQL 17
- Cache: Redis 7
- ORM: Prisma 7
- Infrastructure: Docker Desktop

## Applications

- `apps/pos-desktop` — Restaurant POS
- `apps/admin-web` — Restaurant Admin Dashboard
- `apps/kitchen-web` — Kitchen Order Display
- `services/api` — NestJS Backend API
- `infra` — PostgreSQL and Redis Docker services

## Local Development

Start the database services:

```powershell
cd infra
docker compose up -d
```

Start the backend:

```powershell
cd services/api
npm ci
npm run start:dev
```

Backend development URL: http://localhost:3000

## Team Workflow

- Main branch: `main`
- Feature branches: `feature/...`
- Pull requests required for merging completed work

## Project Status

Initial infrastructure and backend setup are complete.
Restaurant business modules are under development.

## Security

Never commit database credentials, .env files, or production secrets.

Copyright EBIZ Technology Solutions.
All rights reserved.
