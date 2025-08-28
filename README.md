# Reviews Service

Minimal NestJS service for product reviews, replies, likes, and real-time notifications via Socket.IO.

Run (development)

1. Install dependencies

```bash
cd reviews-service
npm install
```

2. Start with Mongo available and MONGO_URI set (see `.env.example`)

```bash
set MONGO_URI=mongodb://localhost:27017/tea-app
npm run start:dev
```

API prefix: `/api`

Notes: This is Phase 1 scaffold. Next phases will implement full endpoints and Socket.IO gateway.

Smoke test (once server is running)

```bash
npm run smoke:test
```

You can change the target API by setting `API` env var, e.g.:

```bash
set API=http://localhost:3001/api && npm run smoke:test
```

Socket client example

Run the example client to listen for real-time events. Pass `USER_ID` to register as a user.

```bash
set USER_ID=user-1 && npm run socket:client
```

Events the client receives:
- `review:created` — broadcast when a new review is posted
- `review:reply` — direct notification when someone replies to your review
- `review:liked` — direct notification when someone likes your review

