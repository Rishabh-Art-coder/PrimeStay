# PrimeStay — Secure Full-Stack MERN Platform

**PrimeStay** is a vacation rental marketplace built with **MongoDB (Atlas-ready), Express 5, React 19 (Vite + Tailwind CSS), and Node.js**, structured with a clean modular architecture and hardened security controls across the stack.

## Project Structure

```text
PrimeStay/
├── client/
│   ├── src/
│   │   ├── api/                 # Modular Axios API clients (withCredentials cookies)
│   │   ├── components/
│   │   │   ├── auth/            # AuthModal, ProtectedRoute
│   │   │   ├── bookings/        # BookingWidget
│   │   │   ├── common/          # Toast
│   │   │   ├── layout/          # Navbar, Footer
│   │   │   └── listings/        # CategoryBar, FiltersModal, ListingCard, MapView, etc.
│   │   ├── context/             # AuthContext (cookie-based session, no localStorage JWT)
│   │   ├── data/                # Static categories & amenities
│   │   ├── pages/               # Route-level pages
│   │   └── utils/               # Format, pricing, and HTML/URL sanitize helpers
│   ├── .env.example
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/              # env.js (validated config), db.js (Atlas-ready), cors.js
    │   ├── constants/           # Shared roles, enums, password rules
    │   ├── controllers/         # HTTP layer calling models/services
    │   ├── middleware/          # auth, security (Helmet + NoSQL sanitize), rateLimiter, validate, error
    │   ├── models/              # User (bcrypt 12 + lockout), Listing, Booking, Review
    │   ├── routes/              # Thin route definitions + central /api router
    │   ├── services/            # token.service.js (JWT HS256 + HttpOnly cookie helpers)
    │   ├── utils/               # AppError, asyncHandler, pricing, security helpers
    │   ├── validators/          # Strict Zod schemas for every write endpoint
    │   ├── seed/                # Safe database seed script
    │   ├── app.js               # Express app factory
    │   └── server.js            # Startup + graceful shutdown
    ├── .env.example
    └── package.json
```

## Security Controls Implemented

- **Passwords (`bcrypt`)**
  - Hashed with `bcryptjs` cost factor **12** (configurable via `BCRYPT_SALT_ROUNDS`).
  - Strong password policy enforced on registration & password change (8–128 chars, uppercase, lowercase, number, special character).
  - Constant-time dummy hash check on unknown emails to prevent timing-based user enumeration.
  - Brute-force **account lockout** after repeated failed logins (`MAX_LOGIN_ATTEMPTS` / `LOCK_TIME_MINUTES`).
- **JWT Authentication & Sessions**
  - Fail-fast env validation (no hardcoded fallback secret — server refuses to boot without a strong `JWT_SECRET`).
  - Strict `HS256` signing & verification with `issuer` and `audience` claims.
  - Tokens stored in **`HttpOnly` + `SameSite` + `Secure` (prod)** cookies instead of `localStorage` (prevents XSS token theft). Bearer header also supported for API clients.
  - Session revocation via `tokenVersion` & `passwordChangedAt` (automatically invalidates old tokens on password change, role change, deactivation, or `POST /api/auth/logout-all`).
- **API & Database Hardening**
  - `helmet` security headers (CSP, referrer policy, `frame-ancestors 'none'`, HSTS in production).
  - Explicit CORS origin allowlist (no wildcard `origin: true` with credentials).
  - `express-rate-limit` global, auth, and write limiters.
  - Strict `zod` request validation & explicit field allowlists (prevents mass assignment of `role`, `rating`, `serviceFeeRate`, `guestFavorite`, etc.).
  - Express 5-safe NoSQL injection (`$...`, dotted keys) & prototype pollution (`__proto__`, `constructor`, `prototype`) sanitizer.
  - `mongoose.isValidObjectId` validation on all `:id` / `:listingId` route params.
  - Request payload cap lowered to `100kb`.
  - Patched `mongoose` driver (0 critical vulnerabilities in `npm audit`).
- **Frontend Security**
  - Fixed stored XSS in Leaflet `MapView` popups using strict HTML escaping and `http/https`-only URL validation.
  - `ProtectedRoute` wrapper for `/host/new`, `/host/edit/:id`, and `/admin`.
  - Dev-only quick role sign-in buttons (hidden automatically in production builds).
  - `http/https` URL validation on listing image inputs.

## MongoDB Atlas Setup (When Ready)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user under **Database Access** with a strong password.
3. Add your IP (or deployment IP) under **Network Access**.
4. Copy your SRV connection string (`mongodb+srv://...`) and paste it into `server/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/primestay?retryWrites=true&w=majority&appName=PrimeStay
   ```
5. (Optional) Seed sample data:
   ```bash
   npm run seed
   ```
   > Seed script uses `SEED_DEFAULT_PASSWORD` from `server/.env` (default in dev: `PrimeStay@2026`) and refuses to wipe production DBs unless `ALLOW_SEED_RESET=true`.

## Quick Start

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure server/.env (copy from server/.env.example if needed)
# Generate a strong JWT secret:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. Run backend & frontend (in separate terminals)
npm run dev:server   # API at http://localhost:5000
npm run dev:client   # App at http://localhost:5173
```

## API Overview

- **Auth**: `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `POST /api/auth/logout-all` · `GET /api/auth/me` · `PUT /api/auth/profile` · `PUT /api/auth/password` · `POST /api/auth/become-host`
- **Listings**: `GET /api/listings` · `GET /api/listings/meta` · `GET /api/listings/:id` · `GET /api/listings/host/mine` · `POST /api/listings` · `PUT /api/listings/:id` · `DELETE /api/listings/:id`
- **Bookings**: `GET /api/bookings/mine` · `GET /api/bookings/host` · `POST /api/bookings` · `PATCH /api/bookings/:id/cancel`
- **Reviews**: `GET /api/reviews/listing/:listingId` · `POST /api/reviews/listing/:listingId` · `DELETE /api/reviews/:id`
- **Users**: `GET /api/users/wishlist` · `POST /api/users/wishlist/:listingId`
- **Admin** (`role === 'admin'`): `GET /api/admin/overview` · `GET/PATCH/DELETE /api/admin/users` · `GET/PATCH/DELETE /api/admin/listings` · `GET/PATCH /api/admin/bookings`
