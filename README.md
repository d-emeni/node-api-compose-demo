# node-api (Docker Compose demo)

A small Node.js API [Application Programming Interface] that connects to MongoDB, saves notes, and returns them.

## Environment variables

- `PORT` (default: 3000)
- `MONGO_URL` (default: mongodb://localhost:27017)
- `DB_NAME` (default: compose_demo)

## Run locally (without Docker)

You need MongoDB running locally, then:

```bash
npm install
npm run dev
```