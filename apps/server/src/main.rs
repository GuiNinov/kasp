mod data;
mod models;
mod tutor;

use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

use crate::models::{Opening, OpeningSummary};

/// Shared application state: the opening catalogue plus tutor (OpenRouter) config.
pub struct AppState {
    openings: Vec<Opening>,
    http: reqwest::Client,
    openrouter_key: Option<String>,
    model: String,
}

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "kasp_server=debug,tower_http=debug,info".into()),
        )
        .init();

    let openrouter_key = std::env::var("OPENROUTER_API_KEY").ok();
    let model = std::env::var("OPENROUTER_MODEL").unwrap_or_else(|_| "openai/gpt-4o-mini".into());
    if openrouter_key.is_none() {
        tracing::warn!("OPENROUTER_API_KEY not set — the tutor endpoint will return a config error.");
    }

    let state = Arc::new(AppState {
        openings: data::openings(),
        http: reqwest::Client::new(),
        openrouter_key,
        model,
    });

    let app = Router::new()
        .route("/api/health", get(health))
        .route("/api/openings", get(list_openings))
        .route("/api/openings/:id", get(get_opening))
        .route("/api/tutor", post(tutor::chat))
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
