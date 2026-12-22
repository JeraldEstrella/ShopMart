# ShopMart

E-commerce platform with a React + TypeScript + Vite client and a Node.js/TypeScript server.

## Structure

- `client/` — React + TypeScript + Vite frontend
- `server/` — Node.js + Express + TypeScript backend

## Tech Stack

- **Client:** React, TypeScript, Vite, TanStack Query, Tailwind CSS
- **Server:** Node.js, Express, TypeScript, PostgreSQL, Redis, Supabase
- **Auth:** JWT-based authentication with role-based access control

## Getting Started

### Prerequisites

- Node.js (v20+)
- PostgreSQL
- Redis

### Client

```bash
cd client
npm install
npm run dev
```

### Server

```bash
cd server
npm install
cp .env.example .env   # configure your environment variables
npm run dev
```

## License

MIT
