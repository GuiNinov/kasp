use std::sync::Arc;

use axum::{
    body::Body,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use bytes::Bytes;
use futures_util::StreamExt;
use serde::Deserialize;
use serde_json::{json, Value};
use tokio_stream::wrappers::ReceiverStream;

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
    /// A wrong move the student just tried (for "why is that bad?" answers).
    pub last_mistake: Option<String>,
    /// When true, the tutor may append an ARROWS directive to draw moves.
    #[serde(default)]
    pub allow_arrows: bool,
    /// Stockfish evaluation of the current position (White's perspective), e.g. "+0.4".
    pub engine_eval: Option<String>,
    /// Stockfish's top move in SAN, e.g. "Nf3".
    pub engine_best: Option<String>,
}

#[derive(Deserialize)]
pub struct ChatRequest {
    pub messages: Vec<ChatMessage>,
    pub context: TutorContext,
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
        (Some(ms), None) => format!("They are working on the \"{ms}\" lines.", ms = ms),
        _ => String::new(),
    };
    let mistake = match &ctx.last_mistake {
        Some(m) => format!("The student just tried {m}, which is not the book move — if they ask, explain concretely why it's inferior here.", m = m),
        None => String::new(),
    };
    let engine = match (&ctx.engine_eval, &ctx.engine_best) {
        (Some(e), Some(b)) => format!(
            "A chess engine evaluates this position at {e} (positive favours White) with the top move {b}. Use this to ground your analysis, but explain ideas in human terms.",
            e = e, b = b
        ),
        (Some(e), None) => format!("A chess engine evaluates this position at {e} (positive favours White).", e = e),
        _ => String::new(),
    };
    let arrows = if ctx.allow_arrows {
        "When you recommend one or more concrete moves, append a final line in EXACTLY this format: \
\"ARROWS: <san> <san>\" using standard algebraic notation (e.g. Nf3 c3 O-O). \
List only legal moves in the current position, at most three, and write nothing after that line."
    } else {
        ""
    };

    format!(
        "You are Kasp, a friendly and precise chess opening tutor. \
The student is learning the {name} ({eco}), playing the {side} pieces. \
Opening summary: {desc} {chapter} \
Moves played so far in this line: {line}. \
Current position (FEN): {fen}. \
{current} {mistake} \
\
Answer the student's question about THIS position and opening. \
Be concise (2–4 sentences unless they ask for more), concrete, and encouraging. \
Use standard algebraic notation for moves. Focus on plans, ideas, typical pawn breaks, \
piece placement, and common mistakes rather than long forced lines. \
If asked about a move that isn't part of this opening, briefly explain why it's inferior. \
Never invent illegal moves. {engine} {arrows}",
        name = ctx.opening_name,
        eco = ctx.eco,
        side = ctx.side,
        desc = ctx.description,
        chapter = chapter,
        line = line,
        fen = ctx.fen,
        current = current,
        mistake = mistake,
        engine = engine,
        arrows = arrows,
    )
}

fn err(status: StatusCode, message: impl Into<String>) -> Response {
    (status, Json(json!({ "error": message.into() }))).into_response()
}

/// Streams the tutor's reply as plain-text chunks (the assistant's delta
/// content), proxied from OpenRouter's SSE so the UI can type it out live.
pub async fn chat(State(state): State<Arc<AppState>>, Json(req): Json<ChatRequest>) -> Response {
    let key = match &state.openrouter_key {
        Some(k) => k.clone(),
        None => {
            return err(
                StatusCode::SERVICE_UNAVAILABLE,
                "The tutor isn't configured. Set OPENROUTER_API_KEY on the server and restart.",
            )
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
        "stream": true,
    });

    let resp = match state
        .http
        .post("https://openrouter.ai/api/v1/chat/completions")
        .bearer_auth(&key)
        .header("HTTP-Referer", "http://localhost:5173")
        .header("X-Title", "Kasp")
        .json(&body)
        .send()
        .await
    {
        Ok(r) => r,
        Err(e) => return err(StatusCode::BAD_GATEWAY, format!("Could not reach OpenRouter: {e}")),
    };

    if !resp.status().is_success() {
        let text = resp.text().await.unwrap_or_default();
        let msg = serde_json::from_str::<Value>(&text)
            .ok()
            .and_then(|v| v.pointer("/error/message").and_then(|m| m.as_str()).map(String::from))
            .unwrap_or_else(|| "unknown error".into());
        return err(StatusCode::BAD_GATEWAY, format!("OpenRouter error: {msg}"));
    }

    // Parse the upstream SSE and forward just the text deltas to the client.
    let (tx, rx) = tokio::sync::mpsc::channel::<Result<Bytes, std::io::Error>>(16);
    tokio::spawn(async move {
        let mut stream = resp.bytes_stream();
        let mut buf = String::new();
        while let Some(chunk) = stream.next().await {
            let Ok(bytes) = chunk else { break };
            buf.push_str(&String::from_utf8_lossy(&bytes));
            while let Some(nl) = buf.find('\n') {
                let line: String = buf.drain(..=nl).collect();
                let line = line.trim();
                let Some(data) = line.strip_prefix("data: ") else { continue };
                if data == "[DONE]" {
                    return;
                }
                if let Ok(v) = serde_json::from_str::<Value>(data) {
                    if let Some(token) = v.pointer("/choices/0/delta/content").and_then(|c| c.as_str()) {
                        if !token.is_empty() && tx.send(Ok(Bytes::from(token.to_owned()))).await.is_err() {
                            return; // client disconnected
                        }
                    }
                }
            }
        }
    });

    Response::builder()
        .header("content-type", "text/plain; charset=utf-8")
        .header("cache-control", "no-cache")
        .body(Body::from_stream(ReceiverStream::new(rx)))
        .unwrap()
}
