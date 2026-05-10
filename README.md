# Realtime Chat (Full-stack)

## Stack
- Backend: Node.js (Express) + Socket.IO + MongoDB (Mongoose)
- Frontend: React (Vite)
- Database: MongoDB

## Environment variables
### Backend
Create `server/.env` from `server/.env.example` and set:
- `JWT_SECRET`

### Frontend
Create `client/.env` from `client/.env.example` (default is fine for local dev).

## Run
### 1) (Optional) Start MongoDB with Docker
```bash
docker compose up -d
```

### 2) Install deps
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 3) Start both apps
```bash
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:4000

