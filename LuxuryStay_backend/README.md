# LuxuryStay Backend

## Requirements
- Node.js (LTS)
- MongoDB Community Server running locally, or a MongoDB connection URI
- VS Code / terminal

## Setup (Windows PowerShell or CMD)
1. Extract this folder.
2. Open terminal inside the extracted `LuxuryStay_backend` folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Set `MONGO_URI` and a long, private `JWT_SECRET` in `.env`.
6. Start the server:

   ```bash
   npm run dev
   ```

7. Test:
   - `http://localhost:5000/`
   - `http://localhost:5000/api/health`

## First admin account
Public `/api/auth/register` intentionally creates only a receptionist account. It never accepts a role from the request. Create the first admin through a trusted one-time database seeding process; do not expose a public admin-registration endpoint.

## Authentication
For protected routes, send:
`Authorization: Bearer YOUR_JWT_TOKEN`

## Main API routes
- `/api/auth` – register, login, current user
- `/api/rooms` – room inventory
- `/api/bookings` – availability and reservations
- `/api/guests` – guest records
- `/api/staff` – staff management
- `/api/housekeeping` – cleaning tasks
- `/api/maintenance` – maintenance requests
- `/api/invoices` – invoices and payment records

## Important notes
This is an educational starter backend, not a production-ready hotel system. Review authorization scope, booking concurrency, timezone/check-in policies, payment ledger/audit history, backups, rate limiting, validation, and secure deployment before real use. Do not use real guest identity document numbers while testing.
