# SkyTracker

SkyTracker is an airline reservation and analytics project with flight search, booking workflows, and a reporting dashboard. The client uses Vue, Vite, Pinia, Tailwind CSS, and D3. The API uses Express, MongoDB, and Socket.IO.

This repository contains a source snapshot of the team project [airlineReservation](https://github.com/patelaryan5/airlineReservation).

## Run locally

Install Node.js 22 or newer and start a separate local MongoDB instance for development.

1. Run `npm ci` in both `client/` and `server/`.
2. Copy `server/.env.example` to `server/.env`. Generate a local signing secret with `openssl rand -hex 32`, set it in `JWT_SECRET`, and point `MONGODB_URI` to your development database.
3. For sample flights, run `npm run seed` from `server/` against a disposable database. The seed replaces the database's SkyTracker users, flights, bookings, and price alerts.
4. Run `npm run dev` in `server/` and `client/` in separate terminals. The Vue dev server listens on port 5173 and proxies requests to the API on port 5001.

Run `npm run build` in `client/` to compile the full frontend. The full app requires a running backend.

Local development captures outgoing mail in memory when SMTP credentials are absent. Configure SMTP explicitly if you need actual delivery. The seeded demo accounts are intended for disposable local databases.

## Portfolio demo

Run `npm run build:demo` in `client/` and serve the resulting `dist-demo/` directory at `/SkyTracker/`. The demo uses fictional schedules and fares in the browser. It includes flight search and comparison and needs no API or database. Its navigation works on a static host without route rewrites.

Run the regular `npm run build` for the full client.

## Repository layout

- `client/` — Vue interface, flight search, booking pages, and reporting views
- `server/` — API, authentication, MongoDB models, scheduled price checks, and Socket.IO updates
