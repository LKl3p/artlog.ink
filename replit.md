# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Authentication**: Clerk (whitelabel auth)

## Apps

### Studio Log (`artifacts/studio-log`)
- **Type**: React + Vite web app
- **Preview**: `/` (root)
- **Description**: Creative practice journal for artists and makers
- **Features**: User auth (Clerk), CRUD journal entries, insights/charts, mobile responsive
- **Design**: Warm cream #FFF8E7, amber/orange accent, sketchbook aesthetic

### API Server (`artifacts/api-server`)
- **Type**: Express 5 API
- **Preview**: `/api`
- **Routes**: `/entries` (CRUD), `/insights/*` (analytics), `/healthz`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `entries` table: id, userId, projectType, title, workDescription, durationMinutes, date, feeling, materials[], createdAt, updatedAt

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
