---
description: Repository Information Overview
alwaysApply: true
---

# Algo Trading Platform Information

## Summary
This repository contains an algorithmic trading platform with a backend built using Elysia.js (Bun runtime) and a planned React frontend. The platform uses TimescaleDB for time-series data storage, Redis for caching, and includes authentication with JWT (jose) and bcrypt for password hashing.

## Structure
- **backend/**: Contains the Elysia.js API server with authentication, database connections, and trading logic
- **frontend/**: Reserved for the planned React frontend with Shadcn UI components
- **backend/src/**: Core server implementation with routes, middleware, and auth logic
- **backend/prisma/**: Database schema and ORM configuration
- **backend/docker/**: Docker configuration for development environment

## Projects

### Backend API Server
**Configuration File**: `backend/package.json`

#### Language & Runtime
**Language**: TypeScript
**Runtime**: Bun
**Build System**: Bun
**Package Manager**: Bun

#### Dependencies
**Main Dependencies**:
- elysia: ^1.3.8 (API framework)
- @elysiajs/cors: ^1.3.3 (CORS middleware)
- @elysiajs/swagger: ^1.3.1 (API documentation)
- @prisma/client: ^6.14.0 (ORM for TimescaleDB)
- @redis/client: ^5.8.1 (Redis client)
- jose: ^6.0.12 (JWT implementation)
- bcryptjs: ^3.0.2 (Password hashing)
- pg: ^8.16.3 (PostgreSQL client)
- zod: ^4.0.17 (Schema validation)

#### Build & Installation
```bash
cd backend
bun install
```

#### Docker
**Docker Compose**: `backend/docker-compose.yml`
**Services**:
- timescaledb: TimescaleDB (PostgreSQL 15) for time-series data
- redis: Redis 7 for caching

#### Database
**ORM**: Prisma
**Schema**: `backend/prisma/schema.prisma`
**Models**:
- Tick: Time-series data for trading ticks
- User: User authentication and management

#### API Structure
**Server**: `backend/src/server.ts`
**Routes**:
- Health: System health checks
- Auth: User authentication and JWT management
- Cache: Redis cache operations

#### Security
**Authentication**: JWT tokens using jose
**Password Storage**: Bcrypt hashing
**Middleware**: Rate limiting, validation

#### Testing
**Test Location**: `backend/tests`
**Run Command**:
```bash
bun test
```

### Frontend (Planned)
**Technology Stack**:
- React with Shadcn UI components
- Zustand for state management
- React Query for data fetching
- TypeScript for type safety

## Integration
The platform is designed to integrate with the Upstox broker SDK for trading operations, with the backend handling authentication, data storage, and trading logic while the frontend will provide the user interface for monitoring and managing trades.