# Health Activity Tracker

A full-stack web app for logging and visualizing daily health activities.

## Features
- **JWT Authentication** — register/login with email & password
- **Activity Logging** — log walking, running, cycling, sleep, and food intake
- **Real-Time Dashboard** — interactive charts and filterable activity table
- **Filters** — filter by activity type and date range

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT (7-day expiry) |

## Project Structure
```
health-tracker/
├── backend/
│   ├── src/
│   │   ├── models/         # User, Activity Mongoose models
│   │   ├── routes/         # /api/auth, /api/activities
│   │   ├── middleware/      # JWT auth middleware
│   │   └── index.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/            # Next.js App Router pages
    │   ├── components/     # ActivityForm, ActivityTable, ActivityChart, Filters
    │   └── lib/            # API client, TypeScript types
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Clone & install

```bash
# Backend
cd health-tracker/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

Backend `.env` (already included, edit as needed):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/health-tracker
JWT_SECRET=your_secret_here
FRONTEND_URL=http://localhost:3000
```

Frontend `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Run

Open two terminals:

```bash
# Terminal 1 — backend
cd health-tracker/backend
npm run dev

# Terminal 2 — frontend
cd health-tracker/frontend
npm run dev
```

Visit **http://localhost:3000**

## API Endpoints

### Auth
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ name, email, password }` | Register a new user |
| POST | `/api/auth/login` | `{ email, password }` | Login, returns JWT |

### Activities (all require `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/activities` | List activities (filter by `type`, `days`, `startDate`, `endDate`) |
| POST | `/api/activities` | Create an activity entry |
| DELETE | `/api/activities/:id` | Delete an activity entry |

#### POST /api/activities body
```json
{
  "date": "2024-01-15",
  "type": "running",
  "value": 5.2,
  "unit": "km",
  "notes": "Morning jog in the park"
}
```

#### Activity Types
| Type | Unit |
|------|------|
| `walking` | steps |
| `running` | km |
| `cycling` | km |
| `sleep` | hours |
| `food intake` | calories |

## Running Tests

```bash
cd health-tracker/backend
npm test
```

## Data Models

### User
```js
{ name, email, password (hashed), createdAt, updatedAt }
```

### Activity
```js
{ user (ref), date, type, value, unit, notes, createdAt, updatedAt }
```
