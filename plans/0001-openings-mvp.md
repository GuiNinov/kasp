# Plan 0001 — Openings MVP

> Status: **scaffolded** · Owner: @GuiNinov · Created: 2026-06-22

## Goal

Let a user pick a chess opening (Queen's Gambit, London, …) and learn its main
line by playing the moves on an interactive board, with coaching notes.

## Scope (this iteration)

- [x] Monorepo skeleton: `apps/server` (Rust/Axum), `apps/web` (React/Vite/TS)
- [x] Server serves a hard-coded catalogue of openings + main lines
- [x] Web lists openings and lets the user pick one
- [x] Trainer board: student plays the line, opponent moves auto-played
- [x] Move validation against the "book" line + per-move coaching note
- [ ] Persist progress (which lines a user has drilled)

## Architecture

```
Browser ──/api──▶ Vite dev proxy ──▶ Axum server (:8080)
   │                                      │
   │  chess.js (move legality)            │  in-memory opening catalogue
   │  react-chessboard (UI)               │  GET /api/openings, /api/openings/:id
```

- **Server is the source of truth** for opening data. The client never hard-codes
  lines, so adding/editing openings is a server-only change (later: a DB).
- **Client owns the chess engine.** `chess.js` validates legality; the trainer
  only checks the played SAN against the expected book move.

## Data model

```
Opening { id, name, eco, side, description, moves: [OpeningMove] }
OpeningMove { san, side, note }
```

## Next steps / ideas

1. **More lines & variations** — model an opening as a move *tree*, not a single
   line, so the trainer can branch on the opponent's reply.
2. **Spaced repetition** — track per-user mastery, resurface weak lines.
3. **Persistence** — Postgres via `sqlx`; users, progress, custom repertoires.
4. **Engine hints** — optional Stockfish (WASM client-side) for "why not X?".
5. **Auth** — accounts so progress follows the user.

## Open questions

- Single canonical line per opening, or a branching repertoire tree? (Leaning tree.)
- Where do opening lines come from long-term — curated by hand, or imported from
  a PGN/ECO database?
