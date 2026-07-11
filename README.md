# AutoVault — Car Dealership Inventory System

A full-stack car dealership inventory application built with **Test-Driven Development (TDD)**. Users can browse, search, and purchase vehicles. Admins can manage inventory (add, update, delete, restock).

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Backend  | Node.js, TypeScript, Express        |
| Database | SQLite (file-based, persistent)     |
| Auth     | JWT (JSON Web Tokens) + bcrypt      |
| Frontend | React 19, TypeScript, Vite          |
| Testing  | Jest + Supertest                    |

## Features

- **Authentication**: Register and login with JWT-secured endpoints
- **Vehicle CRUD** (Admin): Add, update, and delete vehicles
- **Search & Filter**: By make, model, category, and price range
- **Purchase**: Decrease stock quantity (disabled when out of stock)
- **Restock** (Admin): Increase stock quantity
- **Role-based access**: `user` vs `admin` permissions

## Project Structure

```
car-dealership-inventory/
├── backend/
│   ├── src/
│   │   ├── db/           # SQLite setup & migrations
│   │   ├── middleware/   # JWT auth middleware
│   │   ├── routes/       # Express route handlers
│   │   ├── services/     # Business logic
│   │   └── scripts/      # Database seed script
│   └── tests/            # Jest test suites (TDD)
├── frontend/
│   └── src/
│       ├── api.ts        # API client
│       ├── components/   # React UI components
│       ├── context/      # Auth state management
│       └── pages/        # Dashboard page
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd car-dealership-inventory
npm run install:all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env   # Already included; edit JWT_SECRET for production
```

### 3. Seed Sample Data

```bash
npm run seed
```

This creates:
- **Admin**: `admin@dealership.com` / `admin123`
- **Customer**: `customer@example.com` / `customer123`
- 7 sample vehicles

### 4. Run the Application

**Terminal 1 — Backend** (port 3001):
```bash
npm run dev:backend
```

**Terminal 2 — Frontend** (port 5173):
```bash
npm run dev:frontend
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## API Endpoints

| Method | Endpoint                      | Auth   | Role  | Description              |
| ------ | ----------------------------- | ------ | ----- | ------------------------ |
| POST   | `/api/auth/register`          | No     | —     | Register a new user      |
| POST   | `/api/auth/login`             | No     | —     | Login and get JWT        |
| GET    | `/api/vehicles`               | Yes    | Any   | List all vehicles        |
| GET    | `/api/vehicles/search`        | Yes    | Any   | Search/filter vehicles   |
| POST   | `/api/vehicles`               | Yes    | Admin | Add a vehicle            |
| PUT    | `/api/vehicles/:id`           | Yes    | Admin | Update a vehicle         |
| DELETE | `/api/vehicles/:id`           | Yes    | Admin | Delete a vehicle         |
| POST   | `/api/vehicles/:id/purchase`  | Yes    | Any   | Purchase (decrease qty)  |
| POST   | `/api/vehicles/:id/restock`   | Yes    | Admin | Restock (increase qty)   |

## Running Tests

```bash
npm test
```

### Test Report (Latest Run)

See [TEST_REPORT.txt](./TEST_REPORT.txt) for the full output.

```
Test Suites: 2 passed, 2 total
Tests:       21 passed, 21 total

Coverage:
  Statements: 86.27%
  Branches:   64.61%
  Functions:  87.17%
  Lines:      87.30%
```

Tests cover authentication (register, login, validation) and all vehicle endpoints (CRUD, search, purchase, restock, role-based access).

## TDD Approach

Development followed the **Red → Green → Refactor** cycle:

1. **Red**: Write failing tests for auth and vehicle services
2. **Green**: Implement minimal code to pass tests
3. **Refactor**: Extract services, middleware, and clean route handlers

Commit history reflects this journey with descriptive messages at each step.

## Screenshots

**Login page**

![Login page](./docs/screenshots/01-login.png)

**Vehicle dashboard** (customer view with search filters and purchase buttons)

![Vehicle dashboard](./docs/screenshots/02-dashboard.png)

> Admin users see additional controls: Add Vehicle, Edit, Restock, and Delete on each card.

## My AI Usage

### Tools Used

- **Cursor AI (Claude)**: Primary development assistant for this project

### How I Used AI

1. **Project scaffolding**: AI helped generate the initial folder structure, `package.json` files, and TypeScript configuration for both backend and frontend.
2. **TDD test suites**: AI drafted the Jest + Supertest test cases for auth and vehicle endpoints. I reviewed each test to ensure they match the kata requirements and cover edge cases (out-of-stock purchase, admin-only routes, duplicate email).
3. **Backend implementation**: AI generated the service layer (`auth.service.ts`, `vehicle.service.ts`) and Express routes. I simplified the code and verified logic against the tests.
4. **Frontend UI**: AI built the React components (AuthForm, VehicleCard, SearchBar, Dashboard) and CSS styling. I kept the component structure flat and readable for interview discussion.
5. **README & documentation**: AI helped draft this README including setup instructions and the AI usage section itself.
6. **Debugging**: When the Vite scaffold created vanilla TypeScript instead of React, AI quickly converted the frontend to React with the correct dependencies.

### Reflection

AI significantly accelerated the 1-day build timeline. What would have taken 2–3 days manually was achievable in hours. The most valuable use was generating comprehensive test suites upfront — this enforced TDD discipline and caught permission/validation bugs early.

However, I made sure to **read and understand every line** of generated code. AI is a pair programmer, not a substitute for understanding. For the interview, I can explain the JWT flow, SQLite schema, role-based middleware, and why each test case exists.

All commits where AI assisted include the co-author trailer as required.

---

## License

MIT
