# Chef Dharma — Food Delivery & Order Tracking System

Converted from the original Chef Dharma AI-cooking demo into a working food-ordering
platform with a real backend, persistent orders, and a timestamped delivery-tracking
timeline. The original cooking tools (recipe generator, Tamil voice chef, meal
planner, substitutions, photo-to-ingredients) are preserved under **Chef Tools**
(`/chef/*` routes).

## Demo-mode disclosures (important)

- **Persistence**: server-side embedded JSON database at `backend/data/db.json`.
  No external SQL service is configured in this environment, so the database is
  file-embedded and clearly labelled demo mode. All accounts, carts, orders and
  status history live only on the server; localStorage holds nothing but the
  session token.
- **Menu data**: seeded demo listings for a single demo restaurant ("Dharma
  Kitchen") across 7 categories. Admins can create/edit/delete real items, which
  persist in the demo database.
- **Delivery tracking**: simulated status pipeline (Placed → Confirmed →
  Preparing → Ready → Out for Delivery → Delivered) with timestamps recorded by
  the restaurant dashboard. **No GPS / live-location integration.**
- **Payments**: checkout is demo cash-on-delivery; no payment gateway.

## Demo admin credentials

```
email:    admin@dharmachef.test
password: Admin@123
```

(Seeded on first boot; override before first start via `DHARMA_ADMIN_EMAIL` /
`DHARMA_ADMIN_PASSWORD`.)

## Run it

Node.js 18+ required. From the project root:

```bash
npm install          # dependencies (frontend + express + bcryptjs)
npm run build        # production frontend build into dist/
npm run server       # backend API + static host on http://127.0.0.1:8787
```

Then open **http://127.0.0.1:8787/** — customer storefront, admin dashboard
(`/admin/login`) and API (`/api/*`) are all served by that one process.

Development mode (hot reload), with the API proxied from the dev server:

```bash
npm run server       # terminal 1 — backend on 127.0.0.1:8787
npm run dev          # terminal 2 — vite dev server on http://127.0.0.1:5173
```

End-to-end API test suite (registers a user, exercises cart math, places and
tracks an order, cancels one, and drives admin actions):

```bash
powershell -ExecutionPolicy Bypass -File run_e2e.ps1   # backend must be running
```

## Architecture

```
backend/
  server.js          Express app: /api/* routes + static dist/ + SPA fallback
  db.js              Embedded JSON DB (users/admins/categories/foods/carts/
                     addresses/orders/history) with atomic writes + seeding
  auth.js            bcrypt hashing, HMAC session tokens, route guards, validators
  routes/auth.js     register/login/me/admin-login/addresses
  routes/catalog.js  categories/foods (search+filters)/cart (server-side totals)
  routes/orders.js   place order, history, tracking view (with ETA), cancel rules
  routes/admin.js    accept/reject, stepwise status updates, food CRUD,
                     availability, customers, statistics
src/
  services/api.ts    typed REST client (token in localStorage only)
  context/AppContext.tsx  auth + admin + cart state (plus preserved chef state)
  pages/            delivery pages: Home, Menu, FoodDetail, Cart, Checkout,
                     Orders, OrderTracking, Profile, Auth, AdminLogin,
                     AdminDashboard, AdminFoods, About, NotFound
  pages/chef/        preserved original cooking-tool pages
  components/ui/     FoodCard, OrderTimeline (+ original UI components)
_backup_pre_delivery_conversion/   full pre-conversion snapshot
```

## Security notes

- Passwords hashed with bcrypt (10 rounds).
- Session tokens are HMAC-SHA256 signed; set `DHARMA_JWT_SECRET` in production.
- Admin routes require an admin token; customer tokens are rejected (401).
- API inputs validated server-side (email/phone/pincode/password/price/category).
- Secrets only via environment variables — see `.env.example`.

## Environment variables

See `.env.example` for the full list. Key ones:

| Variable | Purpose |
|---|---|
| `DHARMA_API_PORT` | backend port (default 8787) |
| `DHARMA_JWT_SECRET` | token-signing secret (REQUIRED in production) |
| `DHARMA_ADMIN_EMAIL` / `DHARMA_ADMIN_PASSWORD` | first-boot admin seed |
| `VITE_API_BASE` | override API origin (defaults to same-origin `/api`) |
| `VITE_GOOGLE_TTS_API_KEY` | optional Tamil TTS for the preserved Voice Chef tool |
