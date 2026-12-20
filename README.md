# IndieCart — Discover Independent. Support Local.

Full-stack MERN marketplace for independent Instagram-born brands, makers, home bakers, thrift archivists, and emerging creators.

## Problem Statement
Independent makers often rely on fragmented social channels to showcase products and manage customer interest, while shoppers have no single place to discover and support emerging local brands. IndieCart brings product discovery, storefronts, shopping, and maker tools into one marketplace experience.

## Three Workspaces
1. **Customer Marketplace** (`/`) — Editorial Liquid Glass discovery feed, Trending, Aesthetic Bento Grid, Hidden Gems, Made By Hand, Under ₹500, One-of-One Archive, Pre-Launch Validation, Collaborative Collections, Search & Multi-Facet Filters, Brand Storefronts, Wishlist Collections, Shopping Bag, Coupons, Checkout, Account & Loyalty Ledger, DemandConnect (`/demand-connect`), Drops (`/drops`), Group Buying (`/group-buying`).
2. **Vendor Business Dashboard** (`/vendor`) — Multi-step onboarding & storefront editor, live revenue/order analytics (7/30/90 days), Product CRUD + bulk status, Order Management, Product Performance Intelligence & Rule-based Growth Insights, Demand Radar (anonymised aggregated search demand), Drop Manager, Custom Order Inbox, Marketing Campaigns & Coupons, Collab Studio.
3. **Admin Control Dashboard** (`/admin`) — Marketplace overview charts, Vendor Verification queue with history, Product Moderation & reports, User Management, Order & Payment monitoring, Platform Content & Featured Brand curation.

## Design Rules Enforced
- **Zero gradients** anywhere (solid palette + translucent Liquid Glass surfaces via `backdrop-filter`).
- **Zero emojis** across UI, copy, and seed data.
- **No Tailwind CSS** — pure modular CSS architecture (`tokens.css`, `global.css`, `dashboard.css`).
- **Lucide React** icons consistently.
- **Asymmetric editorial hero** with vibrant solid blocks (`#FF4FA3`, `#FF7043`, `#E9F45B`, `#9B72FF`, `#55DDE0`) and `#FAF8F3` warm off-white / `#202027` deep charcoal neutrals.

## Quick Start (Docker)

```bash
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). Docker Compose builds the frontend and API, starts a local MongoDB container, and seeds demo data into its named volume. It does not use MongoDB Atlas or require an environment file. Press `Ctrl+C` to stop the stack, then run `docker compose down` to remove its containers while keeping the demo database.

To reset the local demo database, run `docker compose down -v` before starting again; this removes the Compose-managed MongoDB volume and its data.

For running the API without Docker, provide `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` through the shell or your runtime's environment settings. Normal server startup requires `MONGODB_URI`; the in-memory MongoDB is reserved for `NODE_ENV=test`.
Non-Docker setup requires Node.js 20.19.0 or newer; the Docker images use Node.js 22.

## Demo Accounts (Seeded Dev Data)
| Role | Email | Password |
| :--- | :--- | :--- |
| Customer | `maya@indiecart.demo` | `Demo@123` |
| Vendor (Studio Kala) | `ananya@studiokala.demo` | `Demo@123` |
| Admin | `admin@indiecart.demo` | `Admin@123` |

## Integrations & Environment Variables
Set runtime configuration through environment variables; no environment files or templates are committed:
- **MongoDB**: `MONGODB_URI` is required for normal runtime; Docker Compose provides its local MongoDB URI, and `mongodb-memory-server` is used only when `NODE_ENV=test`.
- **Payments**: Prototype checkout is simulated locally and never contacts a payment provider or charges money; Cash on Delivery is also available.
- **Cloudinary / Meta Instagram / Redis / Google Maps**: Optional integrations are configured through the corresponding server environment variables.

## Hosting
Deploy the frontend to Vercel and the API to a persistent Node.js host such as Render. The API owns a long-running Express server and Socket.IO connection, so it should not be deployed as a Vercel serverless function.

### API service
Create a web service from this repository with `server` as its root directory, `npm install` as the build command, and `npm start` as the start command. Configure:
- `NODE_ENV=production`
- `MONGODB_URI` with the production MongoDB connection string
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong, unique secrets
- `CLIENT_URL` with the deployed Vercel site origin (comma-separate additional allowed origins)
- Keep `SEED_DEMO_DATA` unset or `false` for a production database. Production does not seed demo data unless explicitly enabled. If enabling it for a demo-only database, also set a unique `SEED_ADMIN_PASSWORD`; do not use demo seeding for a database containing real users.

### Vercel frontend
Import the repository into Vercel, set the project root directory to `client`, use `npm run build` as the build command, and `dist` as the output directory. Set `VITE_API_BASE_URL` to the API service origin, for example `https://your-api.example.com` (without `/api`). The frontend adds `/api` for REST requests and connects Socket.IO to the same origin. `client/vercel.json` sends client-side routes to the Vite entry point.

After Vercel assigns the site URL, set that exact origin in the API service's `CLIENT_URL`, then redeploy the API. For local development, leave `VITE_API_BASE_URL` unset to use the existing Vite API and Socket.IO proxies.

Docker Compose is for local review only; it does not deploy the API or MongoDB to Vercel. Production still requires the separate persistent API service and its configured environment variables.

## Production Build
```bash
npm run build:client
```
