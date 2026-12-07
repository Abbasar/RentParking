# ParkShare (RentParking) — P2P Garage & Parking Space Rental Marketplace

A full-stack Peer-to-Peer (P2P) residential garage and private parking space rental marketplace built with **React (Vite)**, **Tailwind CSS**, **Node.js + Express**, and **MySQL (`mysql2`)**.

---

## Key Features

- **Dual-Mode Accounts & JWT Auth**: Register/login with bcrypt-hashed passwords and JWT tokens. Any user can seamlessly switch between **Renter Mode** and **Host Mode** from the navbar or dashboard. Includes profile management for phone number, vehicle plate number, and host payout info.
- **Host Listing Management**: Create, edit, pause/activate, and delete parking spot listings with vehicle type (`Bike`, `Sedan`, `SUV`, `Microbus`), hourly & daily rates, operating hours (`available_from` – `available_to`), GPS coordinates, amenities (`CCTV`, `Security Guard`, `Covered/Indoor`, `EV Charging`), and photos.
- **Smart Search & Conflict-Detection Booking Engine**:
  - Filter by area/address, vehicle type, amenities, price/rating sort, and exact date/time window.
  - **Transactional Conflict Detection**: `POST /api/bookings` uses a MySQL transaction with `SELECT ... FOR UPDATE` row locking and overlap detection (`start_time < requested_end AND end_time > requested_start`) across `pending` and `approved` bookings to prevent double-booking.
  - **Automatic Optimal Pricing**: Calculates exact hours and automatically applies the daily rate cap whenever hourly cost exceeds a single day's rate.
- **Booking Lifecycle & Dashboards**:
  - **Renter Dashboard**: Upcoming/active/completed/cancelled tabs, simulated instant payment, cancellation, **Digital Parking Pass Modal** (Booking ID, host address & contact, vehicle plate, time slot), and post-completion **1–5 Star Reviews**.
  - **Host Dashboard**: Earnings & booking KPI cards, Approve / Reject / Mark Completed workflow, and full listing management.
  - **Admin Panel**: Platform metrics (users, listings, bookings, gross volume) plus listing **Verify/Unverify** and **Suspend/Restore** moderation controls.

---

## Project Structure

```text
RentParking/
├── database/
│   ├── schema.sql          # Normalized MySQL schema (users, garages, bookings, reviews)
│   └── seed.sql            # Realistic sample users, 8 garages, bookings, and reviews
├── server/
│   ├── .env.example        # Backend environment variables template
│   ├── package.json
│   └── src/
│       ├── index.js        # Express entry point
│       ├── config/db.js    # mysql2 connection pool
│       ├── middleware/     # JWT auth, RBAC, centralized error handler
│       ├── routes/         # auth, garages, bookings, reviews, admin
│       └── utils/          # Pricing calculator, datetime validation, DB init script
└── client/
    ├── public/images/      # Local high-resolution residential garage & driveway photos
    ├── package.json
    └── src/
        ├── api/client.js   # Axios client with JWT interceptor
        ├── context/        # AuthContext + Renter/Host mode state
        ├── components/     # Navbar, SearchBar, GarageCard, Modals, ProtectedRoute
        └── pages/          # Home, GarageDetail, Auth, Dashboard, Profile, Admin
```

---

## Prerequisites

- **Node.js** v18+ (recommended v20 or v22)
- **MySQL** 8.0+

---

## Step-by-Step Setup

### 1. Configure Environment Variables

Copy the backend environment template and update it with your local MySQL credentials:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=rent_parking

JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
```

### 2. Initialize & Seed the MySQL Database

**Option A — Using the built-in Node initializer (recommended):**

```bash
cd server
npm install
npm run db:init
```

**Option B — Using the MySQL CLI directly:**

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 3. Run the Backend Server

```bash
cd server
npm run dev
```

The API server runs at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 4. Run the Frontend Dev Server

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## Demo Accounts (Seeded Data)

All seeded accounts share the password **`Password123!`**:

| Role   | Email                   | Password     |
| ------ | ----------------------- | ------------ |
| Host   | `host@parkshare.io`     | `Password123!` |
| Renter | `renter@parkshare.io`   | `Password123!` |
| Admin  | `admin@parkshare.io`    | `Password123!` |

---

## API Overview

| Group    | Endpoints |
| -------- | --------- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| **Garages** | `GET /api/garages` (smart search + conflict filter), `GET /api/garages/my-listings`, `GET /api/garages/:id`, `POST /api/garages`, `PUT /api/garages/:id`, `PATCH /api/garages/:id/availability`, `DELETE /api/garages/:id` |
| **Bookings** | `GET /api/bookings/check-availability`, `POST /api/bookings`, `GET /api/bookings/my-bookings`, `GET /api/bookings/host-bookings`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/pay` |
| **Reviews** | `GET /api/reviews/garage/:garageId`, `POST /api/reviews` |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/listings`, `PATCH /api/admin/listings/:id/verify`, `PATCH /api/admin/listings/:id/suspend`, `GET /api/admin/users` |
