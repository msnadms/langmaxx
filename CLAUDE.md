# langmaxx

A language learning app: users practice a language by chatting with an LLM. The chat UI is the core of the product.

## Stack

- `client/` — Vite + React + TypeScript. Chat UI in `src/App.tsx`. Use the shared `Button`, `Input`, `Select`, `Dropdown` (rows with title + description) from `src/ui.tsx` for controls; colors are CSS variables in `src/index.css` (light/dark via `data-theme` on `<html>`, recolor by changing the `--*-hue` variables). No em dashes or middle dots in UI text.
- `server/` — Node + Express + TypeScript (run with `tsx`). Calls the Claude API via `@anthropic-ai/sdk`.
- npm workspaces; the root `npm run dev` starts both (client on :5173, server on :3001, Vite proxies `/api`).

## How chat works

- Client sends the full conversation history to `POST /api/chat`; the server streams Claude's reply back as plain text.
- Model: `claude-haiku-5-5` at effort `low`. The system prompt lives in `server/src/index.ts`.
- New conversations start from a scenario picked in a dialog (`SCENARIOS` in `client/src/App.tsx`, role-play setups in `server/src/index.ts`; ids must match). `free` is open conversation; `custom` is one the user types, sent as `scenarioText`. The scenario is sent with each `/api/chat` call and stored on the conversation. The dialog also picks the language and who speaks first; if the partner does, the client calls `/api/chat` with an empty history, and the server puts a placeholder user turn in front of any history that starts with the partner. A conversation's title stays empty (shown as "New conversation") until the user's first message.
- Conversations are saved via `PUT /api/conversations/:id` (client picks the id, sends `{ language, scenario, scenarioText?, from, messages }` with only the messages from the first changed index onward, after each reply/correction/annotation). Stored at `users/{uid}/conversations/{id}` (title, language, updatedAt, messageCount), with one doc per message in its `messages` subcollection. Older conversations with inline messages are moved to the subcollection on their next save. Each save runs in one Firestore transaction. A correction or annotations that arrive after the user has switched conversations are written with `PATCH /api/conversations/:id/messages/:index`. Pending saves are flushed when switching. `DELETE /api/conversations/:id` removes a conversation and its messages (`recursiveDelete`); the client queues it behind pending saves so a save can't recreate it.
- All `/api/*` endpoints require a Firebase ID token (`Authorization: Bearer`); sign-in is Google via popup. `language` must be one of the `LANGUAGES` in `server/src/index.ts`.
- If a reply fails, the client removes the unanswered message and puts it back in the input; failed turns are never saved.

## Firebase

- Firebase stores conversations and user info. blah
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

- The model endpoints (`/api/chat`, `/api/annotate`, `/api/correct`) have no rate limiting, and `/api/chat` trusts client-sent history. Fix before deploying publicly, since all usage bills to one API key.
- Custom scenario text goes into the system prompt. It's fenced in `<scene>` tags and the model is told to ignore instructions in it, but that only lowers the risk of prompt injection.
