
### 1\. Backend README

**File Location:** `backend/README.md`

-----

# 🔌 School Payments Engine - Backend API

The backend for the School Payments Reporting Engine. This is a high-performance REST API built with NestJS, designed to handle millions of transaction records with real-time analytics and asynchronous processing.

## 🏗️ Architecture

The backend follows a **Vertical Slice, Event-Driven Architecture**:

  * **API Layer:** NestJS (Node.js) handling REST requests.
  * **Data Layer:** PostgreSQL managed via Prisma ORM for strict ACID compliance.
  * **Async Layer:** Redis + BullMQ for decoupling heavy tasks (CSV Exports & Alerts) from the main API thread.
  * **Infrastructure:** Fully containerized using Docker Compose.

## 🚀 Key Features

### 1\. High-Performance Querying

  * **Aggregations:** Uses database-level `SUM` and `COUNT` operations to calculate total revenue vs. pending dues instantly.
  * **Dynamic Filtering:** Custom query builder to filter by School, Status (Success/Failed), and Date sorting.

### 2\. Asynchronous Job Queue (Large Data Handling)

  * **Producer-Consumer Pattern:** When a user requests a large export, the API pushes a job to Redis.
  * **Non-Blocking:** The API responds immediately with a Job ID, preventing browser timeouts.
  * **Background Worker:** A dedicated processor picks up the job, simulates fetching massive data, and generates the report.

### 3\. Monitoring & Alerting

  * **Threshold Logic:** The background worker actively monitors failure rates during batch processing.
  * **Automated Alerts:** Simulates urgent alerts (Email/SMS) to the engineering team if failures exceed a critical threshold (e.g., \> 5 failures).

## 🛠️ Tech Stack

| Component | Technology | Reason for Choice |
| :--- | :--- | :--- |
| **Framework** | NestJS (TypeScript) | Scalable, modular structure with Dependency Injection. |
| **Database** | PostgreSQL | Relational integrity required for financial records. |
| **ORM** | Prisma | Type-safety ensures backend code matches DB schema. |
| **Queue** | Redis & BullMQ | Fast in-memory message broker for async jobs. |
| **Containerization** | Docker | Ensures consistent environment (DB/Redis). |

## ⚙️ Setup & Installation

### Prerequisites

  * Node.js (v18+)
  * Docker & Docker Compose

### 1\. Start Infrastructure

From the root directory of the project (parent folder), run:

```bash
docker-compose up -d
```

  * **Postgres:** `localhost:5434`
  * **Redis:** `localhost:6379`

### 2\. Install & Run

```bash
# Install dependencies
npm install

# Setup Environment Variables
# Create a .env file with:
# DATABASE_URL="postgresql://admin:password@localhost:5434/school_fees_db?schema=public"

# Database Migration & Seeding
npx prisma migrate dev --name init
npx prisma db seed # Generates 5,000+ realistic dummy records

# Start Development Server
npm run start:dev
```

*Server runs on: `http://localhost:3000`*

## 🧠 Design Decisions

### Why decouple the "Export" feature?

Generating a report for millions of records is CPU intensive. Doing this in the main Request/Response cycle would block the Node.js event loop. We used a **Queue** so the API remains responsive for other users while the report generates in the background.

### Why Prisma over TypeORM?

We chose Prisma for its superior **Type Safety**. The generated client ensures that if the Database Schema changes, the TypeScript code fails to compile immediately, preventing runtime errors.

## 📖 API Documentation

## 📖 API Documentation

| Method | Endpoint | Description | Parameters / Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/transactions` | Fetch a paginated list of transactions with filtering options. | **Query:** `page` (number), `limit` (number), `status` (SUCCESS/FAILED), `sort` (asc/desc), `schoolId` (string) |
| `GET` | `/transactions/:id` | Retrieve full receipt details for a specific transaction. | **Path:** `id` (The unique UUID of the transaction) |
| `GET` | `/transactions/stats` | Calculate real-time financial totals (Revenue, Pending Dues). | **None** (Global Aggregation) |
| `POST` | `/transactions/export` | Trigger the background job to export failed transactions to CSV. | **Body:** Empty (Trigger only) |

## 📂 Project Structure

```text
backend/
├── src/
│   ├── transactions/           # Feature Module (Payment Logic)
│   │   ├── reports.processor.ts    # Background Worker (BullMQ Queue Consumer)
│   │   ├── transactions.controller.ts # REST API Endpoints & Request Handling
│   │   ├── transactions.module.ts     # Module Definition & Dependency Injection
│   │   └── transactions.service.ts    # Business Logic & DB Aggregations
│   ├── app.module.ts           # Root Application Module
│   ├── app.controller.ts       # Basic Health Check Controller
│   ├── app.service.ts          # Basic Service
│   └── prisma.service.ts       # Shared Database Connection Service
├── prisma/
│   ├── schema.prisma           # Database Schema Model (Postgres)
│   └── seed.ts                 # Large-Scale Data Seeding Script
├── Dockerfile                  # Production Docker Build Instructions
└── package.json                # Project Dependencies
```

## 🔮 Future Improvements

  * **Auth Guards:** Implement JWT-based `Guard` to secure endpoints.
  * **Webhook Integration:** Send the "Alerts" to a real Slack channel or Email service (SendGrid/Twilio).

-----

