## Reviews Service — Implementation Plan

Short goal
An isolated, minimal NestJS service that provides product reviews, replies, likes, and real-time notifications via Socket.IO, using the same MongoDB as the existing app.

Checklist (requirements)
- [x] Create a clear phased implementation plan (this file)
- [ ] NestJS APIs: add review, add reply, fetch reviews per product
- [ ] Persist to the same MongoDB database as the existing app
- [ ] Socket.IO gateway in NestJS for real-time notifications
  - [ ] Broadcast on new review
  - [ ] Direct notification for replies and likes

Assumptions
- Service will live in `reviews-service/` as a separate small Nest app.
- Product ID is accepted blindly (no cross-service validation).
- Authentication: lightweight for now — endpoints accept `userId` and `username` in the request body or an `x-user-id` header. Can be swapped to JWT later.

Data model (Mongoose sketch)
- Review
  - _id: ObjectId
  - productId: ObjectId (string)
  - author: { userId: string, username: string }
  - rating: number
  - text: string
  - likes: string[] (userIds)
  - replies: [{ _id, author: {userId, username}, text, createdAt }]
  - timestamps

API endpoints (minimal)
- POST /reviews — create a review
  - body: { productId, userId, username, rating, text }
- POST /reviews/:id/replies — add reply
  - body: { userId, username, text }
- GET /products/:productId/reviews — list reviews
  - query: page, limit (optional)
- POST /reviews/:id/like — toggle like
  - body: { userId }

Socket.IO design
- Client -> Server
  - connect (standard)
  - register { userId } — optional, maps a user to their socket(s)

- Server -> Client events
  - review:created (broadcast to all) { reviewId, productId, author, rating, text, createdAt }
  - review:reply (to review owner) { reviewId, replyId, replier, text, createdAt }
  - review:liked (to review owner) { reviewId, likerId }

Implementation phases

Phase 1 — scaffold & plumbing (goal: runnable Nest app)
- Tasks
  - Scaffold minimal Nest app in `reviews-service/` (TypeScript) with `package.json` and `tsconfig.json`.
  - Add `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/mongoose`, `mongoose`, `socket.io`, `@nestjs/websockets`, `@nestjs/platform-socket.io` to dependencies.
  - Add configuration to read Mongo URI from env. Optionally reuse `backend/config/db.js` env values.
  - Create `src/main.ts` and `src/app.module.ts`.
- Success criteria
  - `npm install` then `npm run start:dev` starts without immediate runtime errors and connects to Mongo if env set.

Phase 2 — schema + basic APIs (goal: create/read reviews)
- Tasks
  - Add Mongoose `Review` schema.
  - Implement `ReviewModule` with `ReviewService` and `ReviewController`.
  - Implement endpoints: POST /reviews, GET /products/:productId/reviews, POST /reviews/:id/like (toggle like).
  - Add simple DTOs and validation (class-validator optional).
- Success criteria
  - Can create a review and fetch it via GET.

Phase 3 — replies + gateway (goal: replies and notifications)
- Tasks
  - Add POST /reviews/:id/replies to append a reply to a review.
  - Implement `ReviewGateway` using Nest's WebSocket Gateway + Socket.IO.
  - Maintain in-memory Map<userId, Set<socketId>> for routing direct notifications.
  - Emit `review:created` (broadcast) when a review is created.
  - Emit `review:reply` to review owner when a reply is added.
  - Emit `review:liked` to owner when like is added.
- Success criteria
  - When creating a review the gateway broadcasts the `review:created` event.
  - When replying, only the review owner receives `review:reply` in real time.

Phase 4 — tests, docs, and smoke checks (goal: verify behavior)
- Tasks
  - Add simple smoke tests or a small test script that connects a client socket and verifies events.
  - Write `README.md` with run instructions and example curl/socket snippets.
  - Validate the service starts and that create/reply/like flows work locally against a real Mongo instance or a local memory-mock if Mongo not available.
- Success criteria
  - Provided scripts demonstrate the real-time notifications working.

Phase 5 — optional improvements (stretch)
- Persist notifications to DB (unread/read status)
- JWT auth guard that reuses existing JWTs from the Express app
- Validate productId by calling products API from `backend/`

Edge cases and notes
- Likes are toggled atomically using `$addToSet` and `$pull`.
- Replies are stored embedded for simplicity; pagination can be added later.
- Socket user mapping is in-memory; multi-server scaling requires Redis adapter (not in scope).

Run notes (developer)
- Environment variables (set these before running):
  - MONGO_URI — MongoDB connection string (use same DB as existing app)
  - PORT — optional, default 3001

Quick next steps I will take after you confirm this plan
1. Scaffold the Nest app (Phase 1).
2. Implement the Review schema and basic endpoints (Phase 2).
3. Implement the Gateway and notification logic (Phase 3).

If you want adjustments to the plan (different paths, auth method, or integration into `backend/`) tell me now; otherwise I will start Phase 1.
