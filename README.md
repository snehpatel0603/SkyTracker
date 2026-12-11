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

The [portfolio demo](https://sneh-patel.com/SkyTracker/) runs from static files. Its fictional schedules, demo profiles, and sample bookings stay in the current browser.

1. Open the Toronto–Vancouver sample search and choose a fare.
2. Select the sample passenger or create a fictional passenger profile. Confirm the simulated booking and see its reference under **My bookings**.
3. Sign out and select the sample manager to review bookings and fares from this browser.

![SkyTracker manager dashboard with sample reservations, seat totals, and simulated sales](docs/manager-demo.png)

Run `npm run test:demo` in `client/` to check role behavior, booking ownership, and local persistence. Run `npm run build:demo` and serve the resulting `dist-demo/` as `/SkyTracker/`. The regular `npm run build` compiles the full client.

## Repository layout

- `client/` — Vue interface, flight search, booking pages, and reporting views
- `server/` — API, authentication, MongoDB models, scheduled price checks, and Socket.IO updates
