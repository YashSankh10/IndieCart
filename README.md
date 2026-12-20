# IndieCart 🛍️

### Discover Independent. Support Local.

**IndieCart** is a full-stack marketplace platform built to bring India's independent creators, emerging brands, small businesses, and local makers into one discoverable shopping ecosystem.

From home bakers and handmade artisans to thrift curators, artists, and small-batch fashion labels, IndieCart helps independent sellers establish their digital storefronts, reach new customers, and manage their businesses — while giving shoppers a place to discover products beyond mainstream brands.

> **Discover something different. Shop small. Support independent.**

---

## ✨ Overview

Independent creators often rely on fragmented social media posts, messaging platforms, and manual order management to run their businesses. This makes product discovery difficult and business operations unnecessarily complicated.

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

---

## 🏗️ Getting Started

Follow these instructions to run IndieCart locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Docker
- Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd IndieCart
```

### 2. Configure Environment Variables

Create the required environment files based on the project's configuration.

Example backend `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/indiecart
JWT_SECRET=your_secure_secret
NODE_ENV=development
```

Example frontend `.env`:

```env
VITE_API_URL=http://localhost:5000
```

**Note:** Environment variable names should match the application's actual configuration. Never commit real credentials, database passwords, or production secrets.

### 3. Run Using Docker Compose

Start the application and its supporting services:

```bash
docker compose up --build
```

To run in the background:

```bash
docker compose up --build -d
```

To stop the application:

```bash
docker compose down
```

### 4. Run Without Docker

If you prefer running the services individually, install the dependencies in the frontend and backend directories.

**Backend**

```bash
cd backend
npm install
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Ensure MongoDB is running and the backend environment variables are configured correctly.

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
2. Connect the frontend repository to Vercel.
3. Configure the frontend API URL.
4. Deploy the Express backend to a suitable hosting provider.
5. Provision a MongoDB Atlas database.
6. Configure production environment variables.
7. Update CORS settings to allow the deployed frontend origin.
8. Verify API connectivity and application functionality.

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

- Integration with payment gateways such as Razorpay.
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

## 👨‍💻 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

---

\<p align="center">   \<strong>IndieCart — Discover Independent. Support Local.\</strong>   \<br/>   Built to empower independent creators and India's emerging small-business ecosystem. \</p>
