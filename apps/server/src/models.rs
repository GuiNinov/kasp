use serde::Serialize;

/// A single move in an opening line, in Standard Algebraic Notation (SAN),
/// paired with a short coaching note explaining the idea behind it.
#[derive(Debug, Clone, Serialize)]
pub struct OpeningMove {
    /// SAN notation, e.g. "e4", "Nf3", "O-O".
    pub san: String,
    /// Whose move this is.
    pub side: Side,
    /// A short explanation of the idea behind the move.
    pub note: String,
}

#[derive(Debug, Clone, Copy, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Side {
    White,
    Black,
}

/// Full opening, including the main line moves. Returned by `/api/openings/:id`.
#[derive(Debug, Clone, Serialize)]
pub struct Opening {
    pub id: String,
    pub name: String,
    /// ECO classification code, e.g. "D06".
    pub eco: String,
    /// Which colour the student is learning to play.
    pub side: Side,
    pub description: String,
    pub moves: Vec<OpeningMove>,
}

/// Lightweight view of an opening for the list endpoint (no moves).
#[derive(Debug, Clone, Serialize)]
pub struct OpeningSummary {
    pub id: String,
    pub name: String,
    pub eco: String,
    pub side: Side,
    pub description: String,
    pub move_count: usize,
}

impl From<&Opening> for OpeningSummary {
    fn from(o: &Opening) -> Self {
        OpeningSummary {
            id: o.id.clone(),
            name: o.name.clone(),
            eco: o.eco.clone(),
            side: o.side,
            description: o.description.clone(),
            move_count: o.moves.len(),
        }
    }
}
