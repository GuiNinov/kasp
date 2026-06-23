use std::sync::Arc;

use axum::{extract::State, http::StatusCode, Json};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

use crate::AppState;

#[derive(Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

/// What the student is currently looking at, sent with every message so the
/// tutor's answers are grounded in the exact position on the board.
#[derive(Deserialize)]
pub struct TutorContext {
    pub opening_name: String,
    pub eco: String,
    pub side: String,
    pub description: String,
    pub milestone: Option<String>,
    pub variant: Option<String>,
    pub fen: String,
    #[serde(default)]
    pub line_so_far: Vec<String>,
    pub current_move: Option<String>,
    pub current_note: Option<String>,
}

#[derive(Deserialize)]
pub struct ChatRequest {
    pub messages: Vec<ChatMessage>,
    pub context: TutorContext,
}

#[derive(Serialize)]
pub struct ChatResponse {
    pub reply: String,
}

fn system_prompt(ctx: &TutorContext) -> String {
    let line = if ctx.line_so_far.is_empty() {
        "the starting position".to_string()
    } else {
        ctx.line_so_far.join(" ")
    };
    let current = match (&ctx.current_move, &ctx.current_note) {
        (Some(m), Some(n)) => format!("The move currently being studied is {m} — the lesson's note for it is: \"{n}\".", m = m, n = n),
        (Some(m), None) => format!("The move currently being studied is {m}.", m = m),
        _ => "The student is at the starting position of the line.".to_string(),
    };
    let chapter = match (&ctx.milestone, &ctx.variant) {
        (Some(ms), Some(v)) => format!("They are studying the \"{ms}\" milestone, variation \"{v}\".", ms = ms, v = v),
        _ => String::new(),
    };

    format!(
        "You are Kasp, a friendly and precise chess opening tutor. \
The student is learning the {name} ({eco}), playing the {side} pieces. \
Opening summary: {desc} {chapter} \
Moves played so far in this line: {line}. \
Current position (FEN): {fen}. \
{current} \
\
Answer the student's question about THIS position and opening. \
Be concise (2–4 sentences unless they ask for more), concrete, and encouraging. \
Use standard algebraic notation for moves. Focus on plans, ideas, typical pawn breaks, \
piece placement, and common mistakes rather than long forced lines. \
If asked about a move that isn't part of this opening, briefly explain why it's inferior. \
Never invent illegal moves.",
        name = ctx.opening_name,
        eco = ctx.eco,
        side = ctx.side,
        desc = ctx.description,
        chapter = chapter,
        line = line,
        fen = ctx.fen,
        current = current,
    )
}

pub async fn chat(
    State(state): State<Arc<AppState>>,
    Json(req): Json<ChatRequest>,
) -> Result<Json<ChatResponse>, (StatusCode, Json<Value>)> {
    let key = match &state.openrouter_key {
        Some(k) => k,
        None => {
            return Err((
                StatusCode::SERVICE_UNAVAILABLE,
                Json(json!({
                    "error": "The tutor isn't configured. Set OPENROUTER_API_KEY on the server and restart."
                })),
            ))
        }
    };

    let mut messages = vec![json!({ "role": "system", "content": system_prompt(&req.context) })];
    for m in &req.messages {
        messages.push(json!({ "role": m.role, "content": m.content }));
    }

    let body = json!({
        "model": state.model,
        "messages": messages,
        "max_tokens": 700,
        "temperature": 0.3,
    });

    let resp = state
        .http
        .post("https://openrouter.ai/api/v1/chat/completions")
        .bearer_auth(key)
        .header("HTTP-Referer", "http://localhost:5173")
        .header("X-Title", "Kasp")
        .json(&body)
        .send()
        .await
        .map_err(|e| {
            (
                StatusCode::BAD_GATEWAY,
                Json(json!({ "error": format!("Could not reach OpenRouter: {e}") })),
            )
        })?;

    let status = resp.status();
    let val: Value = resp.json().await.map_err(|e| {
        (
            StatusCode::BAD_GATEWAY,
            Json(json!({ "error": format!("Unexpected tutor response: {e}") })),
        )
    })?;

    if !status.is_success() {
        let msg = val
            .pointer("/error/message")
            .and_then(|m| m.as_str())
            .unwrap_or("unknown error");
        return Err((
            StatusCode::BAD_GATEWAY,
            Json(json!({ "error": format!("OpenRouter error: {msg}") })),
        ));
    }

    let reply = val
        .pointer("/choices/0/message/content")
        .and_then(|c| c.as_str())
        .unwrap_or("")
        .trim()
        .to_string();

    Ok(Json(ChatResponse { reply }))
}
