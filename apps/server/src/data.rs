use crate::models::{Opening, OpeningMove, Side};

/// Convenience for building a move. Side alternates White/Black starting with White.
fn mv(san: &str, side: Side, note: &str) -> OpeningMove {
    OpeningMove {
        san: san.to_string(),
        side,
        note: note.to_string(),
    }
}

/// The seed catalogue of openings. In-memory for now; swap for a DB later.
pub fn openings() -> Vec<Opening> {
    use Side::{Black, White};

    vec![
        Opening {
            id: "queens-gambit".into(),
            name: "Queen's Gambit".into(),
            eco: "D06".into(),
            side: White,
            description: "White offers a pawn to deflect Black's c-pawn and seize the centre."
                .into(),
            moves: vec![
                mv("d4", White, "Stake a claim in the centre with the queen's pawn."),
                mv("d5", Black, "Black mirrors, contesting the centre."),
                mv("c4", White, "The gambit: offer the c-pawn to pull Black's d-pawn away."),
                mv("e6", Black, "Declined. Black supports d5 and opens the f8 bishop."),
                mv("Nc3", White, "Develop and add pressure on d5."),
                mv("Nf6", Black, "Defend d5 and develop the kingside knight."),
                mv("Bg5", White, "Pin the f6 knight, increasing pressure on d5."),
            ],
        },
        Opening {
            id: "london-system".into(),
            name: "London System".into(),
            eco: "D02".into(),
            side: White,
            description: "A solid, reliable setup White can play against almost anything."
                .into(),
            moves: vec![
                mv("d4", White, "Claim the centre."),
                mv("d5", Black, "Black contests the centre."),
                mv("Nf3", White, "Develop the knight, control e5."),
                mv("Nf6", Black, "Black develops symmetrically."),
                mv("Bf4", White, "The London bishop: develop it outside the pawn chain."),
                mv("e6", Black, "Black opens lines for the f8 bishop."),
                mv("e3", White, "Solidify the centre and free the f1 bishop."),
            ],
        },
        Opening {
            id: "italian-game".into(),
            name: "Italian Game".into(),
            eco: "C50".into(),
            side: White,
            description: "Classical development aiming the bishop at Black's weak f7 square."
                .into(),
            moves: vec![
                mv("e4", White, "Open the king's pawn, freeing bishop and queen."),
                mv("e5", Black, "Black stakes a symmetric claim."),
                mv("Nf3", White, "Develop and attack the e5 pawn."),
                mv("Nc6", Black, "Defend e5."),
                mv("Bc4", White, "Target the f7 square, Black's weakest point."),
                mv("Bc5", Black, "Black mirrors, eyeing f2."),
                mv("c3", White, "Prepare d4 to build a big centre."),
            ],
        },
        Opening {
            id: "ruy-lopez".into(),
            name: "Ruy López".into(),
            eco: "C60".into(),
            side: White,
            description: "The Spanish: pressure Black's knight to undermine the e5 pawn."
                .into(),
            moves: vec![
                mv("e4", White, "King's pawn opening."),
                mv("e5", Black, "Symmetric reply."),
                mv("Nf3", White, "Attack e5."),
                mv("Nc6", Black, "Defend e5."),
                mv("Bb5", White, "The Spanish bishop pins pressure on the c6 knight."),
                mv("a6", Black, "The Morphy Defence: question the bishop."),
                mv("Ba4", White, "Maintain the pin while keeping the bishop active."),
            ],
        },
        Opening {
            id: "sicilian-najdorf".into(),
            name: "Sicilian Defence, Najdorf".into(),
            eco: "B90".into(),
            side: Black,
            description: "Black's most aggressive answer to 1.e4, fighting for the initiative."
                .into(),
            moves: vec![
                mv("e4", White, "White's king's pawn."),
                mv("c5", Black, "The Sicilian: fight for the centre asymmetrically."),
                mv("Nf3", White, "Develop toward the centre."),
                mv("d6", Black, "Support a future e5 and open the c8 bishop."),
                mv("d4", White, "Open the centre."),
                mv("cxd4", Black, "Capture, trading the c-pawn for the d-pawn."),
                mv("Nxd4", White, "Recapture with the knight."),
                mv("Nf6", Black, "Attack the e4 pawn."),
                mv("Nc3", White, "Defend e4."),
                mv("a6", Black, "The Najdorf move: control b5 before developing."),
            ],
        },
    ]
}
