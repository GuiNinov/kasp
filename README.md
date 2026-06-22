# Kasp ♟️

A chess learning app. Pick an opening (Queen's Gambit, London System, …) and learn it move by move on an interactive board.

## Stack

| Layer  | Tech                                              |
| ------ | ------------------------------------------------- |
| Server | Rust, [Axum](https://github.com/tokio-rs/axum), Tokio |
| Web    | React, Vite, TypeScript, chess.js, react-chessboard |
| Mono   | pnpm workspaces (JS) + Cargo workspace (Rust)     |

## Layout

```
kasp/
├── apps/
│   ├── server/   # Rust API (Axum) — serves openings
│   └── web/      # React SPA — the trainer UI
├── plans/        # Planning markdowns
├── Cargo.toml    # Rust workspace
└── pnpm-workspace.yaml
```

## Getting started

```bash
# 1. Install JS deps
pnpm install

# 2. Run the API (http://localhost:8080)
pnpm dev:server

# 3. In another terminal, run the web app (http://localhost:5173)
pnpm dev:web
```

The web dev server proxies `/api/*` to the Rust server, so no CORS config is needed in development.

## API

| Method | Path                  | Description                |
| ------ | --------------------- | -------------------------- |
| GET    | `/api/health`         | Health check               |
| GET    | `/api/openings`       | List all openings (summary)|
| GET    | `/api/openings/:id`   | Full opening with moves    |
