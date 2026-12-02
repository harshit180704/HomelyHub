# HomelyHub — Property Booking Platform

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933)
![Express](https://img.shields.io/badge/Express-Backend-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![Tests](https://img.shields.io/badge/Tests-59%20Passed-brightgreen)

HomelyHub is a full-stack property booking platform built using the MERN stack. It enables travellers to discover and reserve properties while providing hosts with listing management, reservation monitoring and business analytics.

The application emphasizes transactional booking consistency, secure authentication, role-based authorization, responsive design and automated testing.

## Key Features

### Guest Experience

- Property discovery with destination search, category filters, price filters and sorting.
- Detailed property pages with interactive image galleries.
- Date-based availability checking.
- Automatic reservation price calculation.
- Booking history and cancellation.
- Personalized wishlist.
- Reviews restricted to eligible stays.

### Host Experience

- Dedicated host dashboard.
- Property creation, editing and removal.
- Reservation monitoring.
- Booking status filters and search.
- Monthly reservation revenue visualization.
- Property performance analytics.

### Engineering Features

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- MongoDB transactions for concurrent booking protection.
- Server-side price calculation and input validation.
- RESTful API architecture.
- Rate limiting and security middleware.
- Route-based frontend code splitting.
- Automated unit and integration testing.
- Isolated integration test databases.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| Vite | Frontend development and production builds |
| Tailwind CSS | Responsive styling |
| React Router | Client-side navigation |
| Axios | REST API communication |
| Recharts | Host analytics visualizations |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API and middleware |
| MongoDB Atlas | Cloud database |
| Mongoose | Database models, queries and transactions |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Helmet | HTTP security headers |
| Vitest | Automated testing |
| Supertest | HTTP API integration testing |
| Git | Version control |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Express REST API]
    B --> C[Authentication and Authorization]
    C --> D[Controllers]
    D --> E[Booking Service]
    D --> F[Mongoose Models]
    E --> F
    F --> G[(MongoDB Atlas)]
```

The frontend communicates with the Express backend through REST APIs. The backend handles authentication, validation, business logic and database operations. MongoDB stores users, properties, bookings, reviews and wishlists.

## Transactional Booking Engine

HomelyHub prevents overlapping reservations using MongoDB transactions and property-level write coordination.

The booking service:

1. Validates reservation dates and guest capacity.
2. Starts a MongoDB transaction.
3. Updates the property's booking version to coordinate concurrent writes.
4. Checks for overlapping confirmed or completed reservations.
5. Calculates the reservation price using the stored property rate.
6. Creates the booking and commits the transaction.

Concurrent transaction conflicts are handled through MongoDB's transaction retry mechanism.

In an automated integration test, five simultaneous requests attempted to reserve the same property for identical dates. Exactly one booking succeeded, while four requests received HTTP 409 Conflict responses.

## Database Collections

| Collection | Purpose |
|---|---|
| Users | Guest and host accounts |
| Properties | Property listings, pricing and amenities |
| Bookings | Reservation dates, pricing and status |
| Reviews | Property ratings and feedback |
| Wishlists | Saved properties |

## API Overview

| Endpoint | Purpose |
|---|---|
| GET /api/health | Application and database health |
| POST /api/auth/register | Account registration |
| POST /api/auth/login | User authentication |
| GET /api/auth/me | Authenticated profile |
| GET /api/properties | Search and browse properties |
| GET /api/properties/:id | Property details |
| GET /api/properties/mine | Host-owned properties |
| POST /api/properties | Publish a property |
| PATCH /api/properties/:id | Update a property |
| DELETE /api/properties/:id | Remove a property from listings |
| POST /api/bookings | Create a reservation |
| GET /api/bookings/mine | Personal reservations |
| GET /api/bookings/host | Host reservations |
| GET /api/bookings/availability/:propertyId | Reserved dates |
| PATCH /api/bookings/:id/cancel | Cancel a reservation |
| GET /api/wishlist | Saved properties |
| GET /api/reviews/:propertyId | Property reviews |
| GET /api/analytics/host | Host analytics |

## Local Installation

### Prerequisites

- Node.js 22 or later
- npm
- Git
- MongoDB Atlas account or transaction-capable MongoDB deployment

### Clone the repository

```bash
git clone https://github.com/harshit180704/HomelyHub.git
cd HomelyHub
```

### Backend setup

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Configure the MongoDB connection string, JWT secret and other environment variables in `.env`.

To populate the demo property catalogue, configure `DEMO_HOST_PASSWORD` and run:

```bash
npm run seed
npm run dev
```

Backend URL: http://localhost:5001

### Frontend setup

Open another terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Frontend URL: http://localhost:5173

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| NODE_ENV | Application environment |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Token signing secret |
| JWT_EXPIRES_IN | Token expiration |
| CLIENT_URL | Allowed frontend origin |
| DEMO_HOST_PASSWORD | Optional demo host creation password |

### Frontend

| Variable | Purpose |
|---|---|
| VITE_API_URL | Backend API base URL |

Never commit actual credentials or environment secrets.

## Testing

Run the backend test suite:

```bash
cd backend
npm test -- --testTimeout=30000
```

### Verified Results

| Test category | Passed |
|---|---:|
| Date parsing | 15/15 |
| Booking input validation | 12/12 |
| API health | 1/1 |
| Authentication | 6/6 |
| Property management | 4/4 |
| Booking engine | 13/13 |
| Booking management | 6/6 |
| Host analytics | 2/2 |
| **Total automated tests** | **59/59** |

Additionally, 54 manual functional and regression checks were completed successfully.

Integration tests create and clean up uniquely named temporary databases. The configured MongoDB account must have permission to create and drop these test databases.

### Frontend Verification

```bash
cd frontend
npm run lint
npm run build
```

The frontend passed ESLint and production build verification.

## Performance Optimization

Route-based lazy loading separates larger pages, including the host analytics dashboard, from the initial application bundle.

| Metric | Before | After |
|---|---:|---:|
| Main JavaScript bundle | 859.66 kB | 359.56 kB |
| Gzipped main bundle | 255.74 kB | 117.63 kB |

The main JavaScript bundle was reduced by approximately 58.2%.

## Project Structure

```text
HomelyHub/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── utils/
├── .gitignore
└── README.md
```

## Current Limitations and Future Enhancements

- Payment gateway integration.
- Additional guest-based pricing.
- Direct property image uploads.
- Email booking notifications.
- Automated booking completion workflows.
- Expanded automated wishlist and review coverage.
- Continuous integration and deployment.

Reservation revenue represents booking value rather than actual collected payments. Properties and illustrative images are intended for demonstration purposes.

## Author

Harshit Bajaj

GitHub: https://github.com/harshit180704

---

HomelyHub demonstrates full-stack development, REST API design, database modelling, concurrency control, authentication, automated testing and frontend performance optimization.