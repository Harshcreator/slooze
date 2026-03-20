# Architecture and Design Notes

## Overview

The application is a single Next.js project that serves both the frontend and backend:

- The frontend is a reviewer-friendly dashboard for switching personas and exercising every assignment flow.
- The backend is implemented with Next.js Route Handlers and a typed business-logic layer.
- App state is persisted in an HTTP-only cookie. That keeps the demo self-contained and avoids relying on a database for this take-home exercise while still preserving state across requests in the deployed app.

## Layers

### 1. Seed data

[lib/data.ts](/C:/Projects/slooze/lib/data.ts) contains:

- The six required users from the assignment
- Restaurants for India and America
- Menu items per restaurant
- Default payment methods

### 2. Access control

[lib/access.ts](/C:/Projects/slooze/lib/access.ts) contains:

- Role-to-permission mapping
- Actor resolution
- Permission checks
- Country-scope validation

The access model is enforced in the backend before any state change is accepted.

### 3. Business logic

[lib/actions.ts](/C:/Projects/slooze/lib/actions.ts) contains the main application rules:

- View accessible restaurants
- View accessible orders
- Add items to a cart
- Checkout a cart
- Cancel an order
- Update a payment method

Keeping these rules outside the route handlers makes them easy to test.

### 4. API layer

The API layer lives under [app/api](/C:/Projects/slooze/app/api). Each route:

- Resolves the actor
- Loads the current cookie-backed state
- Runs the relevant business action
- Returns JSON and writes the updated state back to the cookie

### 5. Frontend

[components/assignment-dashboard.tsx](/C:/Projects/slooze/components/assignment-dashboard.tsx) provides:

- Persona switching
- Restaurant browsing
- Cart building
- Checkout and cancellation
- Admin-only payment updates
- API trace logging for reviewers

## Why cookie-backed state

Vercel serverless functions do not provide persistent writable storage. A cookie-backed store keeps the demo portable and dependable:

- No database setup needed
- Works locally and on Vercel
- Keeps the review flow simple

For a production system, the same API and access-control layer would be backed by a database and real authentication.
