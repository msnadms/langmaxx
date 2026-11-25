# langmaxx

A language learning app: users practice a language by chatting with an LLM. The chat UI is the core of the product.

## Stack

- `client/` — Vite + React + TypeScript. Chat UI in `src/App.tsx`.
- `server/` — Node + Express + TypeScript (run with `tsx`). Calls the Claude API via `@anthropic-ai/sdk`.
- npm workspaces; the root `npm run dev` starts both (client on :5173, server on :3001, Vite proxies `/api`).

## How chat works

- Client sends the full conversation history to `POST /api/chat`; the server streams Claude's reply back as plain text.
- Model: `claude-haiku-5-5` at effort `low`. The system prompt lives in `server/src/index.ts`.
- History is held in client state only (no persistence yet).

## Firebase

- Firebase stores conversations and user info.
- Client (`client/src/firebase.ts`): Firebase Auth only, for sign-in. Client never touches Firestore directly.
- Server (`server/src/firebase.ts`): `firebase-admin` exports `adminAuth` (verify ID tokens) and `db` (Firestore). All data reads/writes go through the server.
- `firestore.rules` denies all client access; the Admin SDK bypasses rules. Deploy rules with `npx firebase-tools deploy --only firestore:rules`.

## Setup

- `server/.env`: `ANTHROPIC_API_KEY`, `FIREBASE_PROJECT_ID`, `GOOGLE_APPLICATION_CREDENTIALS` (path to service account JSON). See `server/.env.example`.
- `client/.env`: `VITE_FIREBASE_*` web config. See `client/.env.example`.
- Never commit `.env` files or `service-account*.json`.

## Working conventions

- The app is being built feature by feature. Keep changes scoped to the feature asked for; don't add unrequested features.
- Keep it simple and barebones until a feature needs more structure.
- Typecheck with `npx tsc -p client` and `npx tsc -p server`.

## Known gaps (intentional for now)

- `/api/chat` has no auth or rate limiting, and it trusts client-sent history. Fix before deploying publicly, since all usage bills to one API key.
