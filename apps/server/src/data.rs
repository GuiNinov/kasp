use crate::models::{Milestone, Move, Opening, Side, Variant};

// ── builders ──────────────────────────────────────────────
fn mv(san: &str, note: &str) -> Move {
    Move { san: san.into(), note: note.into() }
}
fn variant(id: &str, name: &str, summary: &str, moves: Vec<Move>) -> Variant {
    Variant { id: id.into(), name: name.into(), summary: summary.into(), moves }
}
fn milestone(id: &str, name: &str, summary: &str, variants: Vec<Variant>) -> Milestone {
    Milestone { id: id.into(), name: name.into(), summary: summary.into(), variants }
}

/// The seed catalogue. In-memory for now; swap for a DB later.
/// Each variant's `moves` start *after* the opening's `setup`, with the
/// opponent's branching move first.
pub fn openings() -> Vec<Opening> {
    use Side::{Black, White};

    vec![
        // ══ Queen's Gambit ════════════════════════════════
        Opening {
            id: "queens-gambit".into(),
            name: "Queen's Gambit".into(),
            eco: "D06".into(),
            side: White,
            description: "Offer the c-pawn to deflect Black's d-pawn and dominate the centre. How you continue depends entirely on Black's reply.".into(),
            setup: vec![
                mv("d4", "Claim the centre with the queen's pawn."),
                mv("d5", "Black mirrors, contesting d4 and e4."),
                mv("c4", "The gambit: offer the c-pawn to pull Black's d-pawn off the centre."),
            ],
            milestones: vec![
                milestone(
                    "declined", "Queen's Gambit Declined", "Black supports d5 with …e6. The most solid reply — you'll fight for space and the c-file.",
                    vec![
                        variant("qgd-orthodox", "Orthodox Main Line", "Pin the f6 knight with Bg5 and build the classical centre.",
                            vec![
                                mv("e6", "Black props up d5 and frees the f8 bishop."),
                                mv("Nc3", "Develop and add a second attacker to d5."),
                                mv("Nf6", "Black defends d5 and develops."),
                                mv("Bg5", "Pin the knight, increasing the pressure on d5."),
                                mv("Be7", "Black breaks the pin and prepares to castle."),
                                mv("e3", "Open the bishop's diagonal; a rock-solid centre."),
                            ]),
                        variant("qgd-exchange", "Exchange Variation", "Trade on d5 to fix the structure and play the minority attack on the queenside.",
                            vec![
                                mv("e6", "Black plays the classical …e6."),
                                mv("cxd5", "Release the tension early and fix Black's structure."),
                                mv("exd5", "Black recaptures, accepting a symmetrical pawn front."),
                                mv("Nc3", "Develop; you'll aim for b4-b5, the minority attack."),
                                mv("Nf6", "Black develops naturally."),
                                mv("Bg5", "Pin and pressure d5 once more."),
                            ]),
                        variant("qgd-tarrasch", "Tarrasch Defense", "Black grabs activity with …c5, accepting an isolated d-pawn.",
                            vec![
                                mv("e6", "Black supports d5."),
                                mv("Nc3", "Develop toward d5."),
                                mv("c5", "The Tarrasch: Black strikes for piece activity."),
                                mv("cxd5", "Open the position to target the coming isolated pawn."),
                                mv("exd5", "Black accepts the isolated queen's pawn."),
                                mv("Nf3", "Blockade and pressure d5 with pieces."),
                            ]),
                    ],
                ),
                milestone(
                    "slav", "Slav Defense", "Black supports d5 with …c6, keeping the c8 bishop's diagonal open.",
                    vec![
                        variant("slav-main", "Main Line", "Develop naturally and meet …dxc4 with a4, regaining the pawn.",
                            vec![
                                mv("c6", "Black supports d5 without blocking the c8 bishop."),
                                mv("Nf3", "Develop and control e5."),
                                mv("Nf6", "Black develops the kingside knight."),
                                mv("Nc3", "Pile up on d5."),
                                mv("dxc4", "Black grabs the pawn, planning …b5 to hold it."),
                                mv("a4", "Stop …b5 — you'll recover c4 cleanly."),
                            ]),
                        variant("slav-exchange", "Exchange Slav", "Trade on d5 for a symmetrical, drawish but instructive structure.",
                            vec![
                                mv("c6", "Black plays the Slav."),
                                mv("cxd5", "Exchange to a symmetrical structure."),
                                mv("cxd5", "Black recaptures down the c-file."),
                                mv("Nc3", "Develop toward d5 and the c-file."),
                                mv("Nf6", "Black mirrors."),
                                mv("Nf3", "Complete development; play on the c-file."),
                            ]),
                    ],
                ),
                milestone(
                    "accepted", "Queen's Gambit Accepted", "Black takes on c4. The pawn can't be held — regain it with a superior centre.",
                    vec![
                        variant("qga-classical", "Classical (e3 & Bxc4)", "Calmly prepare to recapture the pawn and build a broad centre.",
                            vec![
                                mv("dxc4", "Black accepts the gambit pawn."),
                                mv("Nf3", "Develop and stop …e5 for now."),
                                mv("Nf6", "Black develops."),
                                mv("e3", "Open the path to recapture on c4."),
                                mv("e6", "Black frees the f8 bishop."),
                                mv("Bxc4", "Recover the pawn with a strong centre and lead in development."),
                            ]),
                        variant("qga-central", "Central Variation (3.e4)", "Grab the whole centre at once — the most ambitious try.",
                            vec![
                                mv("dxc4", "Black takes on c4."),
                                mv("e4", "Occupy the centre immediately."),
                                mv("e5", "Black strikes back at d4."),
                                mv("Nf3", "Defend d4 and develop with tempo."),
                                mv("exd4", "Black releases the tension."),
                                mv("Bxc4", "Recapture the pawn with a big, active centre."),
                            ]),
                    ],
                ),
                milestone(
                    "other", "Other Tries", "Sidelines and gambits Black may surprise you with — know the refutations.",
                    vec![
                        variant("albin", "Albin Counter-Gambit", "Black sacs a pawn with …e5; return it for a safe, better position.",
                            vec![
                                mv("e5", "The Albin: a sharp counter-gambit."),
                                mv("dxe5", "Accept the pawn."),
                                mv("d4", "Black's wedge on d4 is annoying but overextended."),
                                mv("Nf3", "Develop and prepare to round up the d4 pawn."),
                                mv("Nc6", "Black defends the d4 pawn."),
                                mv("g3", "Fianchetto to pressure d4 and Black's centre."),
                            ]),
                        variant("symmetric", "Symmetric Defense", "Black answers …c5; open lines and use your development lead.",
                            vec![
                                mv("c5", "Black strikes symmetrically at d4."),
                                mv("cxd5", "Open the centre."),
                                mv("Nf6", "Black delays recapturing to develop."),
                                mv("e4", "Defend d5 with a broad pawn centre."),
                                mv("Nxe4", "Black grabs the pawn."),
                                mv("dxc5", "Open lines while ahead in development."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ London System ═════════════════════════════════
        Opening {
            id: "london-system".into(),
            name: "London System".into(),
            eco: "D02".into(),
            side: White,
            description: "A reliable, low-theory setup — d4, Nf3, Bf4, e3 — you can steer toward against almost anything.".into(),
            setup: vec![
                mv("d4", "Claim the centre."),
                mv("d5", "Black contests the centre."),
                mv("Nf3", "Develop and control e5."),
                mv("Nf6", "Black develops symmetrically."),
                mv("Bf4", "The London bishop — out of the pawn chain before e3."),
            ],
            milestones: vec![
                milestone(
                    "classical", "Classical …e6", "Black plays the natural …e6. Build the standard London wall and develop harmoniously.",
                    vec![
                        variant("london-e6-main", "Main Setup", "e3, Bd6 trade or Bg3, then Nbd2 and c3 — the textbook London.",
                            vec![
                                mv("e6", "Black opens lines for the f8 bishop."),
                                mv("e3", "Solidify the centre and free the f1 bishop."),
                                mv("Bd6", "Black offers to trade off your good bishop."),
                                mv("Bg3", "Sidestep the trade and keep the strong bishop."),
                                mv("O-O", "Black castles to safety."),
                                mv("Nbd2", "Complete the setup; plan c3, Bd3, and a later e4 or Ne5."),
                            ]),
                    ],
                ),
                milestone(
                    "c5-break", "…c5 Counterstrike", "Black challenges your centre with …c5. Stay calm — the London holds.",
                    vec![
                        variant("london-c5-main", "Solid c3", "Support d4 with c3 and develop behind it.",
                            vec![
                                mv("c5", "Black hits your centre."),
                                mv("e3", "Keep the structure intact."),
                                mv("Nc6", "Black develops and adds pressure to d4."),
                                mv("c3", "Brace d4 — the position stays solid and flexible."),
                            ]),
                        variant("london-c5-qb6", "…Qb6 Pressure", "Black eyes b2; defend accurately and keep developing.",
                            vec![
                                mv("c5", "Black strikes at d4."),
                                mv("e3", "Hold the centre."),
                                mv("Qb6", "Black pressures b2 and d4 at once."),
                                mv("Qc1", "Calmly defend b2; you keep everything together."),
                            ]),
                    ],
                ),
                milestone(
                    "kingside-fianchetto", "…g6 King's Indian Setup", "Black fianchettoes. Take the centre and aim for a comfortable space edge.",
                    vec![
                        variant("london-g6-main", "Central Clamp", "Play e3, h3 and c3 with a pleasant, solid game.",
                            vec![
                                mv("g6", "Black heads for a King's Indian style setup."),
                                mv("e3", "Build the London structure."),
                                mv("Bg7", "Black fianchettoes the bishop."),
                                mv("h3", "Make luft for the f4 bishop before Black plays …Nh5."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ Italian Game ══════════════════════════════════
        Opening {
            id: "italian-game".into(),
            name: "Italian Game".into(),
            eco: "C50".into(),
            side: White,
            description: "Develop quickly and train the bishop on f7. Choose between quiet build-ups and sharp gambits.".into(),
            setup: vec![
                mv("e4", "Open the king's pawn, freeing bishop and queen."),
                mv("e5", "Black stakes a symmetric claim."),
                mv("Nf3", "Develop and attack e5."),
                mv("Nc6", "Black defends e5."),
                mv("Bc4", "Aim the bishop at f7, Black's most vulnerable point."),
            ],
            milestones: vec![
                milestone(
                    "giuoco", "Giuoco Piano …Bc5", "Black mirrors with …Bc5. Choose the slow build-up or the romantic Evans Gambit.",
                    vec![
                        variant("giuoco-pianissimo", "Giuoco Pianissimo", "The 'very quiet game' — c3 and d3, then slowly expand.",
                            vec![
                                mv("Bc5", "Black mirrors, eyeing your f2."),
                                mv("c3", "Prepare d4 to build a centre."),
                                mv("Nf6", "Black develops and hits e4."),
                                mv("d3", "Keep it solid; you'll regroup with Nbd2, Bb3, and a slow build."),
                                mv("O-O", "Black castles."),
                                mv("O-O", "Castle and play the long game."),
                            ]),
                        variant("evans-gambit", "Evans Gambit", "Sacrifice the b-pawn to rip open the centre with tempo.",
                            vec![
                                mv("Bc5", "Black takes the classical square."),
                                mv("b4", "The Evans Gambit — deflect the bishop."),
                                mv("Bxb4", "Black accepts the pawn."),
                                mv("c3", "Gain tempo on the bishop and prepare d4."),
                                mv("Ba5", "Black retreats, keeping the pin idea."),
                                mv("d4", "Blast open the centre with a big lead in development."),
                            ]),
                    ],
                ),
                milestone(
                    "two-knights", "Two Knights …Nf6", "Black counterattacks e4 instead of mirroring. Pick safe d3 or the wild Ng5.",
                    vec![
                        variant("two-knights-d3", "Modern d3", "A calm, modern approach keeping a flexible centre.",
                            vec![
                                mv("Nf6", "Black hits e4 immediately."),
                                mv("d3", "Defend e4 quietly and keep options open."),
                                mv("Bc5", "Black develops actively."),
                                mv("c3", "Prepare d4 and a harmonious setup."),
                            ]),
                        variant("fried-liver", "Knight Attack (Ng5)", "The aggressive Ng5, hitting f7 — sharp and forcing.",
                            vec![
                                mv("Nf6", "Black attacks e4."),
                                mv("Ng5", "Pounce on f7 — the critical, aggressive try."),
                                mv("d5", "Black must hit back in the centre."),
                                mv("exd5", "Open the position."),
                                mv("Na5", "Black sidesteps the fork and chases your bishop."),
                                mv("Bb5+", "Check and keep the extra pawn with care."),
                            ]),
                    ],
                ),
                milestone(
                    "hungarian", "Hungarian Defense …Be7", "Black plays the modest …Be7. Seize the centre with d4.",
                    vec![
                        variant("hungarian-main", "Central d4", "Take the full centre while Black plays passively.",
                            vec![
                                mv("Be7", "A solid but passive square for the bishop."),
                                mv("d4", "Grab the centre at once."),
                                mv("exd4", "Black releases the tension."),
                                mv("Nxd4", "Recapture with a strong, central knight and more space."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ Ruy López ═════════════════════════════════════
        Opening {
            id: "ruy-lopez".into(),
            name: "Ruy López".into(),
            eco: "C60".into(),
            side: White,
            description: "The Spanish: pressure the c6 knight to undermine e5. Black's defense determines your plan.".into(),
            setup: vec![
                mv("e4", "King's pawn opening."),
                mv("e5", "Symmetric reply."),
                mv("Nf3", "Attack e5."),
                mv("Nc6", "Defend e5."),
                mv("Bb5", "The Spanish bishop pins pressure on the knight defending e5."),
            ],
            milestones: vec![
                milestone(
                    "morphy", "Morphy Defense …a6", "Black questions the bishop with …a6 — the main line. Retreat or trade.",
                    vec![
                        variant("ruy-closed", "Closed Ruy López", "Keep the bishop with Ba4 and head for the rich Closed positions.",
                            vec![
                                mv("a6", "Black questions the bishop."),
                                mv("Ba4", "Keep the bishop and the pressure."),
                                mv("Nf6", "Black hits e4 and develops."),
                                mv("O-O", "Castle, offering the e-pawn (it's poisoned)."),
                                mv("Be7", "Black prepares to castle."),
                                mv("Re1", "Defend e4 and prepare c3, d4 — the Closed Ruy."),
                            ]),
                        variant("ruy-exchange", "Exchange Variation", "Trade on c6 to damage Black's structure and play a clean endgame.",
                            vec![
                                mv("a6", "Black questions the bishop."),
                                mv("Bxc6", "Trade, doubling Black's pawns."),
                                mv("dxc6", "Black recaptures, opening lines for the bishops."),
                                mv("O-O", "Castle; your healthier pawn majority tells in the endgame."),
                            ]),
                    ],
                ),
                milestone(
                    "berlin", "Berlin Defense …Nf6", "Black ignores the bishop and hits e4 — extremely solid. Castle and accept the structure.",
                    vec![
                        variant("berlin-main", "Berlin Main", "Castle and play d4; be ready for the famous Berlin endgame.",
                            vec![
                                mv("Nf6", "Black counterattacks e4 — the Berlin."),
                                mv("O-O", "Castle and offer the e-pawn."),
                                mv("Nxe4", "Black grabs it; you get fast development."),
                                mv("d4", "Open the centre against the offside knight."),
                            ]),
                    ],
                ),
                milestone(
                    "other-ruy", "Other Defenses", "Less common replies — the Classical …Bc5 and the wild Schliemann …f5.",
                    vec![
                        variant("classical-bc5", "Classical …Bc5", "Black develops actively; castle and prepare to challenge the bishop.",
                            vec![
                                mv("Bc5", "Black develops the bishop actively."),
                                mv("O-O", "Castle safely first."),
                                mv("Nd4", "Black tries to trade off your strong knight."),
                                mv("Nxd4", "Recapture and keep a pleasant, easy game."),
                            ]),
                        variant("schliemann", "Schliemann Defense", "Black throws in …f5. Meet it head-on with Nc3.",
                            vec![
                                mv("f5", "The Schliemann — a sharp gambit."),
                                mv("Nc3", "The principled reply, keeping the tension."),
                                mv("fxe4", "Black opens the f-file."),
                                mv("Nxe4", "Recapture with a sound, well-placed knight."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ Sicilian Defence, Najdorf (you play Black) ════
        Opening {
            id: "sicilian-najdorf".into(),
            name: "Sicilian Defence, Najdorf".into(),
            eco: "B90".into(),
            side: Black,
            description: "Black's most combative answer to 1.e4. Your plan depends on how White meets the Sicilian.".into(),
            setup: vec![
                mv("e4", "White's king's pawn."),
                mv("c5", "The Sicilian: fight for the centre asymmetrically, on your terms."),
            ],
            milestones: vec![
                milestone(
                    "open", "Open Sicilian (2.Nf3)", "White opens the position with Nf3 and d4 — this is the true Najdorf.",
                    vec![
                        variant("najdorf-main", "Najdorf Main (…a6)", "Reach the Najdorf tabiya: …a6 controls b5 before you develop.",
                            vec![
                                mv("Nf3", "White develops toward an open game."),
                                mv("d6", "Support a later …e5 and open the c8 bishop."),
                                mv("d4", "White opens the centre."),
                                mv("cxd4", "Trade your c-pawn for White's d-pawn."),
                                mv("Nxd4", "White recaptures with the knight."),
                                mv("Nf6", "Attack e4, forcing White to defend."),
                                mv("Nc3", "White defends e4."),
                                mv("a6", "The Najdorf move: deny b5 to White's pieces."),
                            ]),
                        variant("najdorf-english", "English Attack (…e5)", "Against Be3, strike the centre with …e5 and fight for d5.",
                            vec![
                                mv("Nf3", "White develops."),
                                mv("d6", "Prepare …e5 and free the c8 bishop."),
                                mv("d4", "White opens the centre."),
                                mv("cxd4", "Capture toward the centre."),
                                mv("Nxd4", "White recaptures."),
                                mv("Nf6", "Hit e4."),
                                mv("Nc3", "White defends e4."),
                                mv("a6", "The Najdorf move."),
                                mv("Be3", "White sets up the English Attack (f3, Qd2, O-O-O)."),
                                mv("e5", "Strike at once, kicking the knight and claiming the centre."),
                            ]),
                    ],
                ),
                milestone(
                    "alapin", "Alapin (2.c3)", "White avoids the Open Sicilian, planning d4 with a big centre. Hit back immediately.",
                    vec![
                        variant("alapin-d5", "…d5 Main", "Strike the centre with …d5 — the critical, equalising reply.",
                            vec![
                                mv("c3", "White prepares d4 with a broad centre."),
                                mv("d5", "Strike at once before White builds the centre."),
                                mv("exd5", "White captures."),
                                mv("Qxd5", "Recapture; the queen is safe for now."),
                                mv("d4", "White grabs the centre."),
                                mv("Nf6", "Develop and prepare to pressure d4."),
                            ]),
                        variant("alapin-nf6", "…Nf6", "Provoke e5 and target the advanced pawn.",
                            vec![
                                mv("c3", "White plays the Alapin."),
                                mv("Nf6", "Attack e4, inviting e5."),
                                mv("e5", "White gains space."),
                                mv("Nd5", "The knight sits beautifully, eyeing White's weaknesses."),
                            ]),
                    ],
                ),
                milestone(
                    "anti-sicilian", "Anti-Sicilians", "White sidesteps with the Closed Sicilian or a gambit. Develop soundly and equalise.",
                    vec![
                        variant("closed-sicilian", "Closed Sicilian (2.Nc3)", "Mirror White's fianchetto and fight for the centre with …e6/…d5 ideas.",
                            vec![
                                mv("Nc3", "White keeps things closed."),
                                mv("Nc6", "Develop and contest d4."),
                                mv("g3", "White fianchettoes."),
                                mv("g6", "Mirror the setup."),
                                mv("Bg2", "White completes the fianchetto."),
                                mv("Bg7", "You're comfortable and ready to castle."),
                            ]),
                        variant("smith-morra", "Smith-Morra Gambit", "White gambits the d-pawn for development; you can accept and untangle.",
                            vec![
                                mv("d4", "White offers the Smith-Morra Gambit."),
                                mv("cxd4", "Accept the pawn."),
                                mv("c3", "White offers a second pawn for fast development."),
                                mv("dxc3", "Take it; precise development neutralises the attack."),
                                mv("Nxc3", "White develops with tempo — stay solid and you keep the edge."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ French Defense (you play Black) ════════════════
        Opening {
            id: "french-defense".into(),
            name: "French Defense".into(),
            eco: "C00".into(),
            side: Black,
            description: "Meet 1.e4 with …e6 and …d5: a solid pawn chain that counterpunches White's centre. Your plan hinges on White's third move.".into(),
            setup: vec![
                mv("e4", "White's king's pawn."),
                mv("e6", "Prepare …d5 with support — the French move."),
                mv("d4", "White builds the big centre."),
                mv("d5", "Strike at the centre; White must decide how to handle the tension."),
            ],
            milestones: vec![
                milestone(
                    "advance", "Advance Variation", "White locks the centre with 3.e5. Undermine the chain with …c5 and pressure d4.",
                    vec![
                        variant("french-advance-main", "Main Line", "Hit the base of the chain with …c5 and pile up on d4.",
                            vec![
                                mv("e5", "White gains space and locks the centre."),
                                mv("c5", "Strike at the base of the pawn chain."),
                                mv("c3", "White props up d4."),
                                mv("Nc6", "Add a second attacker to d4."),
                            ]),
                        variant("french-advance-qb6", "…Qb6 Pressure", "Train the queen on b2 and d4 to stretch White's defence.",
                            vec![
                                mv("e5", "White locks the centre."),
                                mv("c5", "Challenge d4."),
                                mv("c3", "White supports d4."),
                                mv("Qb6", "Pressure b2 and d4 at once."),
                            ]),
                    ],
                ),
                milestone(
                    "tarrasch", "Tarrasch (3.Nd2)", "White develops flexibly, avoiding the …Bb4 pin. Choose an open or closed structure.",
                    vec![
                        variant("french-tarrasch-open", "Open …c5", "Trade in the centre for free, active piece play.",
                            vec![
                                mv("Nd2", "White keeps c3 free for the c-pawn and sidesteps …Bb4."),
                                mv("c5", "Challenge the centre immediately."),
                                mv("exd5", "White releases the tension."),
                                mv("exd5", "Recapture; you get easy development with an isolated-pawn structure."),
                            ]),
                        variant("french-tarrasch-closed", "Closed …Nf6", "Provoke e5 and manoeuvre against the chain.",
                            vec![
                                mv("Nd2", "White's flexible knight move."),
                                mv("Nf6", "Invite White to commit with e5."),
                                mv("e5", "White grabs space."),
                                mv("Nfd7", "Reroute the knight to undermine the chain with …c5 and …f6."),
                            ]),
                    ],
                ),
                milestone(
                    "knight-c3", "3.Nc3", "White's most testing move. Pin with …Bb4 (Winawer) or develop with …Nf6 (Classical).",
                    vec![
                        variant("french-winawer", "Winawer", "Pin the knight, double White's pawns, and play for the structure.",
                            vec![
                                mv("Nc3", "White develops and defends e4."),
                                mv("Bb4", "Pin the knight — the Winawer."),
                                mv("e5", "White closes the centre."),
                                mv("c5", "Counterattack the chain at once."),
                                mv("a3", "White questions the bishop."),
                                mv("Bxc3+", "Trade off, doubling White's c-pawns."),
                            ]),
                        variant("french-classical", "Classical", "Develop solidly with …Nf6 and accept a slightly cramped but sound game.",
                            vec![
                                mv("Nc3", "White develops toward e4 and d5."),
                                mv("Nf6", "Develop and challenge e4 — the Classical."),
                                mv("Bg5", "White pins the knight."),
                                mv("Be7", "Break the pin and prepare to castle."),
                                mv("e5", "White gains space."),
                                mv("Nfd7", "Retreat and prepare to strike with …c5 and …f6."),
                            ]),
                    ],
                ),
                milestone(
                    "exchange", "Exchange (3.exd5)", "White releases the tension for a symmetrical position. Play actively for the win, not the draw.",
                    vec![
                        variant("french-exchange-main", "Symmetrical", "Develop naturally and fight for the open e-file.",
                            vec![
                                mv("exd5", "White trades, symmetrising the structure."),
                                mv("exd5", "Recapture; the position is open and equal."),
                                mv("Nf3", "White develops."),
                                mv("Nf6", "Mirror and aim pieces at the centre."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ Caro-Kann Defense (you play Black) ═════════════
        Opening {
            id: "caro-kann".into(),
            name: "Caro-Kann Defense".into(),
            eco: "B10".into(),
            side: Black,
            description: "Support …d5 with …c6 for a rock-solid game and a healthy bishop. White's third move sets the battle.".into(),
            setup: vec![
                mv("e4", "White's king's pawn."),
                mv("c6", "Prepare …d5 with the c-pawn, keeping the c8 bishop free."),
                mv("d4", "White builds the centre."),
                mv("d5", "Challenge e4 on your terms."),
            ],
            milestones: vec![
                milestone(
                    "advance", "Advance (3.e5)", "White grabs space. Develop your bishop outside the chain before …e6 — the key Caro idea.",
                    vec![
                        variant("caro-advance", "…Bf5 Main", "Get the light-squared bishop out before locking it in with …e6.",
                            vec![
                                mv("e5", "White locks the centre and gains space."),
                                mv("Bf5", "Develop the bishop outside the pawn chain — the point of the Caro."),
                                mv("Nf3", "White develops."),
                                mv("e6", "Now build the chain; your bishop is already active."),
                            ]),
                    ],
                ),
                milestone(
                    "classical", "Classical (3.Nc3)", "White invites …dxe4. Recapture and decide where the c8 bishop belongs.",
                    vec![
                        variant("caro-classical", "Classical …Bf5", "Trade on e4 and develop the bishop actively to f5.",
                            vec![
                                mv("Nc3", "White prepares to recapture on e4."),
                                mv("dxe4", "Take, opening lines."),
                                mv("Nxe4", "White recaptures."),
                                mv("Bf5", "Develop with tempo, hitting the knight."),
                            ]),
                        variant("caro-karpov", "Karpov …Nd7", "Prepare …Ngf6 without allowing the bishop to be chased.",
                            vec![
                                mv("Nc3", "White heads for e4."),
                                mv("dxe4", "Capture."),
                                mv("Nxe4", "White recaptures."),
                                mv("Nd7", "The solid Karpov move, preparing …Ngf6 safely."),
                            ]),
                    ],
                ),
                milestone(
                    "exchange", "Exchange & Panov", "White trades on d5. Meet the quiet Exchange or the sharper Panov with sound development.",
                    vec![
                        variant("caro-exchange", "Exchange", "Recapture and develop for an easy, balanced game.",
                            vec![
                                mv("exd5", "White trades."),
                                mv("cxd5", "Recapture down the c-file."),
                                mv("Bd3", "White develops the bishop."),
                                mv("Nc6", "Develop and contest the centre."),
                            ]),
                        variant("caro-panov", "Panov-Botvinnik", "White plays c4 for an IQP middlegame; blockade and develop.",
                            vec![
                                mv("exd5", "White trades on d5."),
                                mv("cxd5", "Recapture."),
                                mv("c4", "White strikes for an isolated-queen-pawn position."),
                                mv("Nf6", "Develop and prepare to blockade d5."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ Scotch Game (you play White) ═══════════════════
        Opening {
            id: "scotch-game".into(),
            name: "Scotch Game".into(),
            eco: "C45".into(),
            side: White,
            description: "Open the centre at once with d4. You trade central tension for fast development and clear plans.".into(),
            setup: vec![
                mv("e4", "King's pawn opening."),
                mv("e5", "Black mirrors."),
                mv("Nf3", "Attack e5."),
                mv("Nc6", "Black defends e5."),
                mv("d4", "The Scotch — strike the centre immediately."),
                mv("exd4", "Black captures."),
                mv("Nxd4", "Recapture with the knight; you have a free, open game."),
            ],
            milestones: vec![
                milestone(
                    "classical", "Classical (4…Bc5)", "Black hits the d4 knight. Defend it and develop with tempo.",
                    vec![
                        variant("scotch-classical", "Main Line", "Bolster d4 with Be3 and meet …Qf6 with c3.",
                            vec![
                                mv("Bc5", "Black attacks the d4 knight."),
                                mv("Be3", "Defend the knight and prepare to challenge the bishop."),
                                mv("Qf6", "Black piles on d4."),
                                mv("c3", "Defend d4 and gain space; you stand comfortably."),
                            ]),
                    ],
                ),
                milestone(
                    "knight", "Modern (4…Nf6)", "Black hits e4. Choose the Mieses (trade and e5) or develop with Nc3.",
                    vec![
                        variant("scotch-mieses", "Mieses Variation", "Trade on c6 and gain space with e5 against the f6 knight.",
                            vec![
                                mv("Nf6", "Black attacks e4."),
                                mv("Nxc6", "Trade, damaging Black's pawns."),
                                mv("bxc6", "Black recaptures."),
                                mv("e5", "Kick the knight and seize space — the Mieses main line."),
                            ]),
                        variant("scotch-fourknights", "Four Knights", "Develop naturally with Nc3 into a balanced Four Knights Scotch.",
                            vec![
                                mv("Nf6", "Black attacks e4."),
                                mv("Nc3", "Defend e4 and develop."),
                                mv("Bb4", "Black pins the knight."),
                                mv("Nxc6", "Resolve the centre on your terms."),
                            ]),
                    ],
                ),
                milestone(
                    "check", "Check (4…Bb4+)", "Black throws in a check. Block with c3 and roll out a strong centre.",
                    vec![
                        variant("scotch-bb4", "Main Line", "Interpose c3 with tempo and build the centre.",
                            vec![
                                mv("Bb4+", "Black checks to disrupt your development."),
                                mv("c3", "Block the check and gain a tempo on the bishop."),
                                mv("Bc5", "Black retreats, eyeing d4."),
                                mv("Be3", "Reinforce d4 and keep your space edge."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ King's Indian Defense (you play Black) ═════════
        Opening {
            id: "kings-indian".into(),
            name: "King's Indian Defense".into(),
            eco: "E60".into(),
            side: Black,
            description: "Let White build a big centre, then counterattack it with …e5 and a kingside pawn storm. White's setup decides your plan.".into(),
            setup: vec![
                mv("d4", "White claims the centre."),
                mv("Nf6", "Develop and control e4."),
                mv("c4", "White grabs more central space."),
                mv("g6", "Prepare the king's-indian fianchetto."),
                mv("Nc3", "White develops and supports e4."),
                mv("Bg7", "Fianchetto: your bishop eyes the long diagonal and White's centre."),
            ],
            milestones: vec![
                milestone(
                    "e4-systems", "Big Centre (4.e4)", "White takes the full centre. After …d6, prepare the thematic …e5 break against whatever White sets up.",
                    vec![
                        variant("kid-classical", "Classical (Nf3)", "Against Nf3 and Be2, hit the centre with …e5 — the heart of the KID.",
                            vec![
                                mv("e4", "White builds the broad centre."),
                                mv("d6", "Support the coming …e5 and open the c8 bishop."),
                                mv("Nf3", "White develops classically."),
                                mv("O-O", "Castle into safety."),
                                mv("Be2", "White completes development."),
                                mv("e5", "Strike at the centre — the thematic KID break."),
                            ]),
                        variant("kid-saemisch", "Sämisch (f3)", "White plays f3 for a big pawn centre; counter with …e5 and queenside play.",
                            vec![
                                mv("e4", "White builds the centre."),
                                mv("d6", "Prepare …e5."),
                                mv("f3", "The Sämisch: White over-protects e4 and prepares Be3, Qd2."),
                                mv("O-O", "Castle and get ready to strike."),
                                mv("Be3", "White develops."),
                                mv("e5", "Challenge the centre at once."),
                            ]),
                        variant("kid-four-pawns", "Four Pawns Attack", "White grabs space with f4; hit back with …c5 in Benoni style.",
                            vec![
                                mv("e4", "White builds the centre."),
                                mv("d6", "Prepare to counter."),
                                mv("f4", "The Four Pawns Attack — maximum space."),
                                mv("O-O", "Castle first."),
                                mv("Nf3", "White develops."),
                                mv("c5", "Strike at the over-extended centre, Benoni-style."),
                            ]),
                    ],
                ),
                milestone(
                    "fianchetto", "Fianchetto (Nf3 & g3)", "White fianchettoes for a safe, positional game. Develop smoothly and strike with …e5.",
                    vec![
                        variant("kid-fianchetto", "Main Line", "Castle, play …d6 and prepare …e5 or …Nbd7 against the calm setup.",
                            vec![
                                mv("Nf3", "White develops flexibly."),
                                mv("O-O", "Castle into safety."),
                                mv("g3", "White heads for the Fianchetto system."),
                                mv("d6", "Support the …e5 break."),
                                mv("Bg2", "White completes the fianchetto."),
                                mv("e5", "Strike in the centre — equal and double-edged."),
                            ]),
                    ],
                ),
            ],
        },
        // ══ English Opening (you play White) ═══════════════
        Opening {
            id: "english-opening".into(),
            name: "English Opening".into(),
            eco: "A10".into(),
            side: White,
            description: "Open with 1.c4, a flexible flank opening. You can transpose into many structures — your reply depends on Black's first move.".into(),
            setup: vec![
                mv("c4", "The English: stake a claim on d5 from the flank."),
            ],
            milestones: vec![
                milestone(
                    "reversed-sicilian", "Reversed Sicilian (1…e5)", "Black grabs the centre. Treat it as a Sicilian a tempo up.",
                    vec![
                        variant("english-reversed", "Main Line", "Develop with Nc3 and Nf3, playing a Sicilian with colours reversed.",
                            vec![
                                mv("e5", "Black takes the centre."),
                                mv("Nc3", "Develop and fight for d5."),
                                mv("Nf6", "Black develops."),
                                mv("Nf3", "Pressure e5 and develop."),
                                mv("Nc6", "Black defends e5; a rich, flexible middlegame awaits."),
                            ]),
                    ],
                ),
                milestone(
                    "symmetric", "Symmetric (1…c5)", "Black mirrors. Steer toward a fianchetto setup and play for a small, lasting edge.",
                    vec![
                        variant("english-symmetric", "Main Line", "Develop the knights and fianchetto for harmonious pressure.",
                            vec![
                                mv("c5", "Black mirrors your flank move."),
                                mv("Nf3", "Develop toward the centre."),
                                mv("Nf6", "Black develops."),
                                mv("Nc3", "Add pressure to d5."),
                                mv("Nc6", "Black mirrors; you'll fianchetto and play on the long diagonal."),
                            ]),
                    ],
                ),
                milestone(
                    "anglo-indian", "Anglo-Indian (1…Nf6)", "Black develops flexibly. Build a fianchetto setup and keep your options open.",
                    vec![
                        variant("english-anglo", "Fianchetto Setup", "Meet …g6 with a fianchetto of your own for a solid, flexible game.",
                            vec![
                                mv("Nf6", "Black develops and eyes e4 and d5."),
                                mv("Nc3", "Develop and control d5/e4."),
                                mv("g6", "Black heads for a fianchetto."),
                                mv("g3", "Mirror with your own fianchetto."),
                                mv("Bg7", "Black completes the fianchetto."),
                                mv("Bg2", "Complete development; a balanced, strategic battle lies ahead."),
                            ]),
                    ],
                ),
            ],
        },
    ]
}
