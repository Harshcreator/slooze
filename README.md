# Slooze Food Ordering Assignment

This repository contains a full-stack food ordering application built with Next.js. It implements the functional requirements from the assignment, the required RBAC matrix, and the bonus country-scoped relational access model for India and America.

## Stack

- Next.js 15 with the App Router
- React 19
- TypeScript
- Route Handlers for the backend APIs
- Cookie-backed demo state so the deployed app works cleanly on Vercel without external infrastructure

## Features delivered

- Restaurant and menu browsing
- Cart creation by adding food items
- Checkout and payment for Admin and Manager roles only
- Order cancellation for Admin and Manager roles only
- Payment method updates for Admin only
- Country-based data access for Managers and Members
- Browser UI that exercises every API and records request/response traces

## Demo personas

- Nick Fury: Admin
- Captain Marvel: Manager - India
- Captain America: Manager - America
- Thanos: Team Member - India
- Thor: Team Member - India
- Travis: Team Member - America

## RBAC summary

| Function | Admin | Manager | Member |
| --- | --- | --- | --- |
| View restaurants and menu items | Yes | Yes | Yes |
| Create order (add food items) | Yes | Yes | Yes |
| Place order (checkout and pay) | Yes | Yes | No |
| Cancel order | Yes | Yes | No |
| Update payment method | Yes | No | No |

Managers and Members are also restricted to data for their own country only.

## API endpoints

- `GET /api/session?actorId=<userId>`
- `GET /api/restaurants?actorId=<userId>`
- `GET /api/orders?actorId=<userId>`
- `POST /api/cart/items`
- `POST /api/orders/checkout`
- `POST /api/orders/:orderId/cancel`
- `PATCH /api/users/:userId/payment-method`

An example collection is included at [docs/api-collection.json](/C:/Projects/slooze/docs/api-collection.json).

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Quality checks

```bash
npm run lint
npm test
npm run build
```

## Project notes

- Seed data lives in [lib/data.ts](/C:/Projects/slooze/lib/data.ts).
- Access control helpers live in [lib/access.ts](/C:/Projects/slooze/lib/access.ts).
- Domain logic lives in [lib/actions.ts](/C:/Projects/slooze/lib/actions.ts).
- Architecture notes live in [docs/architecture.md](/C:/Projects/slooze/docs/architecture.md).

## Deployment

The app is set up for Vercel deployment with no extra environment variables.

- Deployment URL: [https://slooze-8bi67kehz-harshcreators-projects.vercel.app](https://slooze-8bi67kehz-harshcreators-projects.vercel.app)
