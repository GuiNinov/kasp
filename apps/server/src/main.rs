mod data;
mod models;

use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::get,
    Json, Router,
};
use serde_json::{json, Value};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

use crate::models::{Opening, OpeningSummary};

/// Shared, read-only application state. The opening catalogue lives here.
struct AppState {
    openings: Vec<Opening>,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "kasp_server=debug,tower_http=debug,info".into()),
        )
        .init();

    let state = Arc::new(AppState {
        openings: data::openings(),
    });

    let app = Router::new()
        .route("/api/health", get(health))
        .route("/api/openings", get(list_openings))
        .route("/api/openings/:id", get(get_opening))
        .with_state(state)
        // In dev the Vite proxy means CORS is unused, but a permissive layer
        // keeps things working if the web app is served from another origin.
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http());

    let addr = "0.0.0.0:8080";
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    tracing::info!("Kasp server listening on http://{addr}");
    axum::serve(listener, app).await.unwrap();
}

async fn health() -> Json<Value> {
    Json(json!({ "status": "ok", "service": "kasp-server" }))
}

async fn list_openings(State(state): State<Arc<AppState>>) -> Json<Vec<OpeningSummary>> {
    let summaries = state.openings.iter().map(OpeningSummary::from).collect();
    Json(summaries)
}

async fn get_opening(
    State(state): State<Arc<AppState>>,
    Path(id): Path<String>,
) -> Result<Json<Opening>, (StatusCode, Json<Value>)> {
    match state.openings.iter().find(|o| o.id == id) {
        Some(opening) => Ok(Json(opening.clone())),
        None => Err((
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "opening not found", "id": id })),
        )),
    }
}
