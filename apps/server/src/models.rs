use serde::Serialize;

#[derive(Debug, Clone, Copy, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Side {
    White,
    Black,
}

/// A single move in a line, in Standard Algebraic Notation, with a coaching
/// note. The side to move is derived from its index (White starts).
#[derive(Debug, Clone, Serialize)]
pub struct Move {
    pub san: String,
    pub note: String,
}

/// A concrete line within a milestone. `moves` is the continuation *after* the
/// opening's shared `setup`, beginning with the opponent's move that defines
/// the line, then alternating from the student's reply onward.
#[derive(Debug, Clone, Serialize)]
pub struct Variant {
    pub id: String,
    pub name: String,
    pub summary: String,
    pub moves: Vec<Move>,
}

/// A chapter of the curriculum — "how to play when the opponent does X".
#[derive(Debug, Clone, Serialize)]
pub struct Milestone {
    pub id: String,
    pub name: String,
    pub summary: String,
    pub variants: Vec<Variant>,
}

/// Full opening, returned by `/api/openings/:id`.
#[derive(Debug, Clone, Serialize)]
pub struct Opening {
    pub id: String,
    pub name: String,
    pub eco: String,
    /// Which colour the student is learning to play.
    pub side: Side,
    pub description: String,
    /// Shared moves leading into the branch point (the diagram's trunk).
    /// Ends on the student's move, so each variant begins with the opponent's reply.
    pub setup: Vec<Move>,
    pub milestones: Vec<Milestone>,
}

/// Lightweight view for the list endpoint.
#[derive(Debug, Clone, Serialize)]
pub struct OpeningSummary {
    pub id: String,
    pub name: String,
    pub eco: String,
    pub side: Side,
    pub description: String,
    pub milestone_count: usize,
    pub variant_count: usize,
}

impl From<&Opening> for OpeningSummary {
    fn from(o: &Opening) -> Self {
        OpeningSummary {
            id: o.id.clone(),
            name: o.name.clone(),
            eco: o.eco.clone(),
            side: o.side,
            description: o.description.clone(),
            milestone_count: o.milestones.len(),
            variant_count: o.milestones.iter().map(|m| m.variants.len()).sum(),
        }
    }
}
