# IndieCart 🛍️

### Discover Independent. Support Local.

**IndieCart** is a full-stack marketplace platform built to bring India's independent creators, emerging brands, small businesses, and local makers into one discoverable shopping ecosystem.

From home bakers and handmade artisans to thrift curators, artists, and small-batch fashion labels, IndieCart helps independent sellers establish their digital storefronts, reach new customers, and manage their businesses — while giving shoppers a place to discover products beyond mainstream brands.

> **Discover something different. Shop small. Support independent.**

---

## ✨ Overview

### Problem Statement

Independent makers often rely on fragmented social channels to showcase products and manage customer interest, while shoppers have no single place to discover and support emerging local brands. IndieCart brings product discovery, storefronts, shopping, and maker tools into one marketplace experience.

IndieCart addresses this gap by bringing together three interconnected experiences:

- **Customer Marketplace:** Discover independent brands, explore products, save favourites, and shop through curated collections.
- **Vendor Business Dashboard:** Manage storefronts, products, orders, customer inquiries, and business performance.
- **Admin Control Dashboard:** Oversee marketplace operations, verify sellers, moderate products, and maintain platform quality.

The platform is designed with a focus on accessibility, discoverability, and empowering India's growing independent creator economy.

---

## 🚀 Key Features

### 🛒 1. Customer Marketplace

A discovery-first shopping experience designed to help customers find unique products and independent brands.

- **Smart Discovery:** Browse products and brands with search and category-based filters.
- **Location-Based Discovery:** Explore independent businesses across different Indian cities.
- **Hidden Gems:** Discover emerging brands and lesser-known creators.
- **Under ₹500:** Explore affordable products within a defined budget.
- **One-of-One Archive:** Discover unique, limited-edition, and one-of-a-kind products.
- **Pre-Launch Validation:** Explore upcoming products and support emerging product ideas.
- **Brand Storefronts:** Visit individual seller pages and explore their collections.
- **Wishlist:** Save interesting products for later.
- **Shopping Bag:** Add and manage products before checkout.
- **Coupons:** Apply promotional codes and discounts.
- **Collaborative Collections:** Explore shared shopping and curated collections.
- **Drops & Group Buying:** Discover limited releases and collective purchasing opportunities.
- **DemandConnect:** Participate in demand-driven product discovery and connect interest with creators.
- **Loyalty Features:** Explore customer engagement and rewards-related functionality.

### 🏪 2. Vendor Business Dashboard

A centralized business workspace that helps independent sellers manage their online presence and operations.

**Storefront Management**

- Create and customize business storefronts.
- Complete vendor onboarding.
- Manage business information and brand identity.
- Add, edit, and manage product listings.

**Order & Sales Management**

- Track incoming customer orders.
- Monitor order statuses.
- Access sales analytics and business performance metrics.
- Understand individual product performance.

**Business Growth Tools**

- Access aggregated customer demand signals.
- Manage custom-order inquiries.
- Create and manage product drops.
- Organize marketing campaigns.
- Create and manage discount coupons.
- Explore brand collaborations and partnership opportunities.

### 🛡️ 3. Admin Control Dashboard

An administrative workspace designed to maintain marketplace quality, trust, and operational control.

- Vendor registration and verification.
- Product listing moderation.
- Customer reports and issue handling.
- User management.
- Order management and oversight.
- Featured-brand selection and marketplace curation.

---

## 🧰 Tech Stack

IndieCart follows a MERN-style full-stack architecture.

| Layer               | Technologies                     |
| ------------------- | -------------------------------- |
| Frontend            | React.js, Vite                   |
| Backend             | Node.js, Express.js              |
| Database            | MongoDB                          |
| ODM                 | Mongoose                         |
| Authentication      | Password Hashing, Signed Tokens  |
| Containerization    | Docker, Docker Compose           |
| Frontend Deployment | Vercel                           |
| Backend Deployment  | Separate Node.js hosting service |
| Database Hosting    | MongoDB Atlas                    |

### Architecture Overview

```mermaid
flowchart TB
    U[Customers] --> F[React + Vite Frontend]
    V[Vendors] --> F
    A[Administrators] --> F

    F --> API[Node.js + Express API]

    API --> AUTH[Authentication]
    API --> M[Mongoose ODM]
    M --> DB[(MongoDB)]

    subgraph Application
        F
        API
        AUTH
        M
    end

    subgraph Database
        DB
    end
```

### Application Structure

- **Frontend:** Handles marketplace discovery, storefronts, customer interactions, and role-specific dashboards.
- **Backend:** Provides API endpoints, business logic, authentication, and marketplace operations.
- **Database:** Stores application data, including users, vendors, products, orders, and related marketplace information.
- **Authentication:** Uses password hashing and signed tokens to support authenticated application access.
- **Repository:** `client/` contains the React/Vite frontend, `server/` contains the Express/Socket.IO API, and `docker-compose.yml` at the repository root runs the local review stack.

---

## 🏗️ Getting Started

The repository is `https://github.com/YashSankh10/IndieCart`. No `.env` files or environment templates are committed.

### Prerequisites

For Docker, install Git, Docker, and Docker Compose. For a non-Docker setup, use Node.js 20.19.0 or newer and npm.

### 1. Clone the Repository

```bash
git clone https://github.com/YashSankh10/IndieCart.git
cd IndieCart
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). Compose builds the frontend and API, starts local MongoDB, and seeds demo data into its named volume. It does not use MongoDB Atlas or require an environment file.

Press `Ctrl+C` to stop the stack, then run `docker compose down` to remove its containers while keeping the demo database. To reset the local demo database, run `docker compose down -v` before starting again; this removes the Compose-managed MongoDB volume and its data.

### 3. Run Without Docker

Start the API from the repository root:

```bash
cd server
npm install
npm run dev
```

Normal server startup requires `MONGODB_URI`; the in-memory MongoDB is reserved for tests. Configure `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in your shell or hosting environment. No environment file is needed or committed.

In a second terminal, start the frontend:

```bash
cd client
npm install
npm run dev
```

For local development, leave `VITE_API_BASE_URL` unset to use the Vite API and Socket.IO proxies.

---

## ☁️ Deployment

IndieCart supports a separated frontend and backend deployment architecture.

| Component        | Hosting                             |
| ---------------- | ----------------------------------- |
| React Frontend   | Vercel                              |
| Express API      | Independent Node.js hosting service |
| MongoDB Database | MongoDB Atlas                       |

### Deployment Workflow

1. Push the project to GitHub.
2. Deploy the `server/` API to a persistent Node.js hosting service.
3. Configure the API's production environment variables and MongoDB Atlas connection.
4. Import the repository into Vercel with `client` as the project root.
5. Set `VITE_API_BASE_URL` in Vercel to the deployed API origin.
6. Set the API's `CLIENT_URL` to the deployed frontend origin and redeploy the API.

### API service

Configure the API service with `server` as its root directory, `npm install` as its build command, and `npm start` as its start command. Set:

- `NODE_ENV=production`
- `MONGODB_URI` to the production MongoDB connection string
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to strong, unique secrets
- `CLIENT_URL` to the deployed Vercel site origin (comma-separate additional allowed origins)

Keep `SEED_DEMO_DATA` unset or `false` for a production database. Production does not seed demo data unless explicitly enabled. For a demo-only database, enabling seed data also requires a unique `SEED_ADMIN_PASSWORD`; do not seed a database containing real users.

### Vercel frontend

Set the Vercel project root directory to `client`, the build command to `npm run build`, and the output directory to `dist`. Set `VITE_API_BASE_URL` to the API service origin without `/api`; the frontend adds `/api` for REST requests and connects Socket.IO to the same origin. `client/vercel.json` sends client-side routes to the Vite entry point.

The public demo is [indie-cart.vercel.app](https://indie-cart.vercel.app). The frontend is hosted on Vercel; the Express API and MongoDB require separate hosting. Docker Compose is for local review only and does not deploy the API or MongoDB to Vercel.

### Environment variables

No environment files are committed. Configure these values through the shell or the relevant hosting dashboard:

- `MONGODB_URI` — required for normal API runtime
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — authentication secrets
- `CLIENT_URL` — allowed frontend origin for the API
- `VITE_API_BASE_URL` — API origin used by the Vercel frontend; omit for local Vite proxying

---

## 🔐 Security Considerations

The application incorporates foundational security practices:

- Password hashing instead of storing plaintext passwords.
- Signed tokens for authentication.
- Environment-based configuration for sensitive values.
- Separation of frontend, backend, and database services.

For production deployment, additional measures such as request validation, rate limiting, secure cookie configuration, role-based authorization, and audit logging should be enforced.

---

## ⚠️ Project Status & Limitations

**IndieCart is currently a prototype.**

The application demonstrates the intended marketplace experience and its customer, vendor, and administrator workflows.

Current limitations:

- Checkout is simulated.
- Cash on Delivery is available as a prototype checkout option.
- No live payment gateway is integrated.
- No real monetary transactions are processed.

The platform is intended for demonstration, evaluation, and further development rather than production commerce.

---

## 🔮 Future Enhancements

Potential areas for further development include:

- A production payment-provider integration, if needed.
- Real-time order and delivery tracking.
- Seller verification enhancements.
- AI-powered product and brand recommendations.
- Advanced demand forecasting and seller analytics.
- Real-time notifications and messaging.
- Improved collaborative shopping experiences.
- Integration with logistics and shipping providers.
- Enhanced loyalty and referral programmes.

---

## 🎯 Vision

IndieCart aims to make independent commerce more accessible by connecting creators with customers who value originality, craftsmanship, and local entrepreneurship.

Instead of competing with independent brands for visibility, the platform gives them a shared space to grow, collaborate, and build lasting customer relationships.

**Because great products deserve to be discovered, no matter how small the brand behind them.**

---

## Code0 Development Activities

The following are my Code0 activities and the independent checks I performed:

1. **Feature planning and development:** I used Code0 to break down Vendor Business Dashboard features into smaller tasks, identify React components, Express API endpoints, and MongoDB models, and streamline implementation within the existing architecture. **Independently verified:** tested product management, vendor workflows, and API integration. **Outcome:** the dashboard work was organized around the existing components, endpoints, and models.
2. **API debugging and error handling:** I used Code0 to analyze React-to-Express API flows, investigate validation, auth middleware, controllers, and database operations, identify failure points, and improve error handling. **Independently verified:** tested API endpoints with actual requests, inspected server logs, and verified database operations. **Outcome:** failure points were identified and error handling was improved.
3. **Code review and refactoring:** I used Code0 to identify duplication, unnecessary dependencies, and organization improvements; explore reusability, maintainability, and separation of concerns; and apply changes while preserving existing functionality. **Independently verified:** reviewed modified code, checked affected workflows, and tested for regressions. **Outcome:** the changes focused on organization and maintainability while retaining existing functionality.

---

## 👨‍💻 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

---

<p align="center">
  <strong>IndieCart — Discover Independent. Support Local.</strong>
  <br />
  Built to empower independent creators and India's emerging small-business ecosystem.
</p>
