import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { MoveData } from "react-chessboard-ui";
import type { Opening, OpeningNode, Variant } from "../types";
import { buildTree, moveLabel } from "../openingGraph";
import { moveReaches, placement } from "../chessMatch";
import { evaluate } from "../engine";
import type { TutorContext } from "../api";
import { Board } from "./Board";
import { ExploreBoard } from "./ExploreBoard";
import { TutorChat } from "./TutorChat";

interface Props {
  opening: Opening;
  onBack: () => void;
  /** Lines to drill. Defaults to the whole opening. */
  variants?: Variant[];
  /** What's being drilled, shown in the header. */
  scopeLabel?: string;
}

interface Miss {
  fen: string;
  san: string;
  note: string;
}

export function OpeningTrainer({ opening, onBack, variants, scopeLabel }: Props) {
  const lines = useMemo(
    () => variants ?? opening.milestones.flatMap((m) => m.variants),
    [opening, variants]
  );
  const tree = useMemo(() => buildTree(opening, lines), [opening, lines]);

  const game = useRef(new Chess());
  const node = useRef<OpeningNode>(tree);
  const [fen, setFen] = useState(game.current.fen());
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<"" | "success" | "error">("");
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const [explain, setExplain] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const [blunderNote, setBlunderNote] = useState("");
  const evalToken = useRef(0);
  const [, setTick] = useState(0);

  // Scoring (refs + tick so the display updates without extra state churn).
  const stats = useRef({ attempted: 0, firstTry: 0, streak: 0, best: 0 });
  const wrongHere = useRef(false);
  const misses = useRef<Miss[]>([]);
  const lastWrong = useRef<string>("");

  // Mistakes-review / free-exploration phase.
  const [phase, setPhase] = useState<"line" | "review" | "explore">("line");
  const [reviewIdx, setReviewIdx] = useState(0);
  const reviewList = useRef<Miss[]>([]);

  const studentSide = opening.side;

  function isStudentTurn(): boolean {
    return (game.current.turn() === "w") === (studentSide === "white");
  }

  function advanceOpponent(): OpeningNode[] {
    const played: OpeningNode[] = [];
    while (node.current.children.length > 0 && !isStudentTurn()) {
      const choices = node.current.children;
      const pick = choices[Math.floor(Math.random() * choices.length)];
      game.current.move(pick.san ?? "");
      node.current = pick;
      played.push(pick);
    }
    return played;
  }

  function start() {
    const fresh = new Chess();
    game.current = fresh;
    node.current = tree;
    stats.current = { attempted: 0, firstTry: 0, streak: 0, best: 0 };
    wrongHere.current = false;
    misses.current = [];
    lastWrong.current = "";
    setPhase("line");
    advanceOpponent();
    setFen(game.current.fen());
    setTone("");
    setHint(false);
    setExplain(false);
    setBlunderNote("");
    setDone(node.current.children.length === 0);
    setMessage(
      node.current.children.length === 0
        ? "This line has no moves to play."
        : "Your move — find the book continuation."
    );
    setTick((t) => t + 1);
  }

  useEffect(start, [tree]);

  function onLineMove(data: MoveData) {
    if (done || node.current.children.length === 0 || !isStudentTurn()) return;
    setHint(false);
    setExplain(false);
    setBlunderNote("");

    const reached = placement(data.FEN ?? "");
    const match = node.current.children.find((c) => moveReaches(game.current.fen(), c.san ?? "", reached));

    if (!match) {
      // Recover the SAN of the move they tried (for the tutor's context).
      let attempted = "";
      try {
        const from = game.current.fen();
        for (const m of new Chess(from).moves({ verbose: true })) {
          const t = new Chess(from);
          t.move(m.san);
          if (placement(t.fen()) === reached) {
            attempted = m.san;
            break;
          }
        }
      } catch {
        /* ignore */
      }
      lastWrong.current = attempted;
      if (!wrongHere.current) {
        const main = node.current.children[0];
        misses.current.push({ fen: game.current.fen(), san: main.san ?? "", note: main.note });
      }
      wrongHere.current = true;
      stats.current.streak = 0;
      setTone("error");
      setMessage("That's not the book move here — try again.");
      setTick((t) => t + 1);

      // Ask the engine how costly the attempted move was (student's perspective).
      const wrongFen = data.FEN ?? "";
      if (wrongFen && attempted) {
        const id = ++evalToken.current;
        evaluate(wrongFen, {
          depth: 11,
          onUpdate: (u) => {
            if (!u.done || id !== evalToken.current) return;
            if (u.mate != null && -u.mate < 0) {
              setBlunderNote(`The engine finds a forced mate against you after ${attempted}.`);
            } else if (u.scoreCp != null) {
              const studentCp = -u.scoreCp; // after your move it's the opponent to move
              if (studentCp <= -120) {
                setBlunderNote(`Engine: ${attempted} leaves you worse (${(studentCp / 100).toFixed(1)}).`);
              }
            }
          },
        });
      }
      return;
    }

    stats.current.attempted += 1;
    if (!wrongHere.current) {
      stats.current.firstTry += 1;
      stats.current.streak += 1;
      stats.current.best = Math.max(stats.current.best, stats.current.streak);
    }
    wrongHere.current = false;
    lastWrong.current = "";

    game.current.move(match.san ?? "");
    node.current = match;
    const playedSan = match.san ?? "";
    const reply = advanceOpponent();
    setFen(game.current.fen());

    if (node.current.children.length === 0) {
      setDone(true);
      setTone("success");
      setMessage(`Line complete — well played.`);
    } else {
      setTone("success");
      const last = reply[reply.length - 1];
      setMessage(`✓ ${playedSan} — ${match.note}${last ? `  ·  Opponent: ${last.san}` : ""}`);
    }
    setTick((t) => t + 1);
  }

  function onReviewMove(data: MoveData) {
    const m = reviewList.current[reviewIdx];
    if (!m) return;
    if (moveReaches(m.fen, m.san, placement(data.FEN ?? ""))) {
      const nextIdx = reviewIdx + 1;
      if (nextIdx >= reviewList.current.length) {
        setDone(true);
        setTone("success");
        setMessage("All mistakes cleared. Nicely done.");
        setTick((t) => t + 1);
      } else {
        setReviewIdx(nextIdx);
        game.current = new Chess(reviewList.current[nextIdx].fen);
        setFen(reviewList.current[nextIdx].fen);
        setTone("");
        setHint(false);
        setMessage(`Mistake ${nextIdx + 1} of ${reviewList.current.length} — find the move.`);
        setTick((t) => t + 1);
      }
    } else {
      setTone("error");
      setMessage("Not quite — try the book move again.");
      setTick((t) => t + 1);
    }
  }

  function startReview() {
    reviewList.current = [...misses.current];
    setReviewIdx(0);
    setPhase("review");
    setDone(false);
    setTone("");
    setHint(false);
    setExplain(false);
    const first = reviewList.current[0];
    game.current = new Chess(first.fen);
    setFen(first.fen);
    setMessage(`Mistake 1 of ${reviewList.current.length} — find the move.`);
    setTick((t) => t + 1);
  }

  // Next book move → the hint arrow + explanation (works in both phases).
  const nextHint = useMemo(() => {
    if (phase === "review") {
      const m = reviewList.current[reviewIdx];
      if (!m || done) return null;
      try {
        const mv = new Chess(m.fen).move(m.san);
        return { from: mv.from as string, to: mv.to as string, note: m.note };
      } catch {
        return null;
      }
    }
    if (done || !isStudentTurn() || node.current.children.length === 0) return null;
    const child = node.current.children[0];
    try {
      const mv = new Chess(game.current.fen()).move(child.san ?? "");
      return { from: mv.from as string, to: mv.to as string, note: child.note };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, done, phase, reviewIdx]);

  const hintArrow: [string, string] | undefined =
    hint && nextHint ? [nextHint.from, nextHint.to] : undefined;

  // Score sheet (line phase) built from the moves played.
  const history = game.current.history();
  const studentToMove = phase === "line" && !done && node.current.children.length > 0 && isStudentTurn();
  const rows: { no: number; white?: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({ no: i / 2 + 1, white: history[i], black: history[i + 1] });
  }
  if (studentToMove) {
    const ply = history.length;
    const no = Math.floor(ply / 2) + 1;
    if (ply % 2 === 0) rows.push({ no, white: "?", black: undefined });
    else rows[rows.length - 1] = { ...rows[rows.length - 1], black: "?" };
  }
  function ply(text?: string) {
    if (text === undefined) return <span className="scoresheet__ply">·</span>;
    const pending = text === "?";
    return <span className={`scoresheet__ply ${pending ? "is-current" : "is-done"}`}>{text}</span>;
  }

  const s = stats.current;
  const accuracy = s.attempted > 0 ? Math.round((s.firstTry / s.attempted) * 100) : null;

  if (phase === "explore") {
    return <ExploreBoard initialFen={fen} orientation={studentSide} onBack={start} />;
  }

  // Context for the tutor: the live position + what's expected + any slip.
  const expected = node.current.children[0];
  let curSan: string | undefined;
  let curNote: string | undefined;
  if (phase === "review") {
    const m = reviewList.current[reviewIdx];
    if (m && !done) {
      curSan = m.san;
      curNote = m.note;
    }
  } else if (expected && !done && isStudentTurn()) {
    curSan = expected.san;
    curNote = expected.note;
  }
  const tutorContext: TutorContext = {
    opening_name: opening.name,
    eco: opening.eco,
    side: studentSide,
    description: opening.description,
    milestone: scopeLabel,
    fen,
    line_so_far: history,
    current_move: curSan ? (phase === "review" ? curSan : moveLabel(history.length, curSan)) : undefined,
    current_note: curNote,
    last_mistake: lastWrong.current || undefined,
  };

  return (
    <div className="lesson-stage">
      <div className="trainer__board">
        <Board
          fen={fen}
          orientation={studentSide}
          interactive={!done}
          playerColor={studentSide}
          onUserMove={phase === "review" ? onReviewMove : onLineMove}
          arrow={hintArrow}
        />
        <p className="muted board__hint">
          {phase === "review"
            ? "Replay the move you missed. Drag a piece to move."
            : "Drag a piece to move. The opponent may vary — answer what's played."}
        </p>
      </div>

      <aside className="trainer__panel">
        <button className="link panel__back" onClick={onBack}>
          ← Back
        </button>
        <div className="trainer__head">
          <p className="eyebrow">
            {opening.eco} · {phase === "review" ? "Review" : "Practice"}
          </p>
          <h2>{scopeLabel ?? opening.name}</h2>
        </div>

        <div className="trainer__tags">
          <span className={`pill pill--${studentSide}`}>Play as {studentSide}</span>
          <span className="muted">Streak {s.streak}</span>
          {accuracy !== null && <span className="muted">Accuracy {accuracy}%</span>}
          {phase === "line" && (
            <button
              className={`filter-chip ${testMode ? "is-active" : ""}`}
              onClick={() => setTestMode((t) => !t)}
              title="Hide hints and just play"
            >
              Test mode
            </button>
          )}
        </div>

        <div className={`message ${tone === "success" ? "message--success" : ""} ${tone === "error" ? "message--error" : ""}`}>
          {message}
        </div>

        {blunderNote && <div className="blunder-note">⚠ {blunderNote}</div>}

        {!done && !testMode && (
          <div className="hint-bar">
            <button
              className={`hint-btn ${hint ? "is-active" : ""}`}
              onClick={() => setHint((h) => !h)}
              disabled={!nextHint}
            >
              <span aria-hidden>↗</span> See movement
            </button>
            {phase === "line" && (
              <button
                className={`hint-btn ${explain ? "is-active" : ""}`}
                onClick={() => setExplain((e) => !e)}
                disabled={!nextHint}
              >
                <span aria-hidden>ⓘ</span> Explain
              </button>
            )}
          </div>
        )}

        {explain && nextHint && (
          <div className="hint-explain">
            <span className="hint-explain__label">Why this move</span>
            <p>{nextHint.note}</p>
          </div>
        )}

        {phase === "line" && (
          <div className="scoresheet">
            <div className="scoresheet__row scoresheet__head">
              <span>#</span>
              <span>White</span>
              <span>Black</span>
            </div>
            {rows.map((r) => (
              <div className="scoresheet__row" key={r.no}>
                <span className="scoresheet__no">{r.no}</span>
                {ply(r.white)}
                {ply(r.black)}
              </div>
            ))}
          </div>
        )}

        {done && phase === "line" && (
          <div className="summary">
            <div className="summary__stats">
              <div><span className="summary__num">{accuracy ?? 100}%</span><span className="summary__lbl">accuracy</span></div>
              <div><span className="summary__num">{s.best}</span><span className="summary__lbl">best streak</span></div>
              <div><span className="summary__num">{misses.current.length}</span><span className="summary__lbl">misses</span></div>
            </div>
            <div className="summary__actions">
              {misses.current.length > 0 && (
                <button className="btn" onClick={startReview}>
                  Drill {misses.current.length} mistake{misses.current.length > 1 ? "s" : ""} →
                </button>
              )}
              <button className={misses.current.length > 0 ? "btn btn--ghost" : "btn"} onClick={start}>
                Practice again
              </button>
              <button className="btn btn--ghost" onClick={() => setPhase("explore")}>
                Explore freely with the engine →
              </button>
            </div>
          </div>
        )}

        {done && phase === "review" && (
          <div className="summary">
            <p className="summary__cleared">✓ Mistakes cleared.</p>
            <button className="btn" onClick={start}>
              Practice the line again
            </button>
          </div>
        )}

        {!done && phase === "line" && (
          <button className="btn btn--ghost" onClick={start}>
            Reset line
          </button>
        )}
      </aside>

      <TutorChat key={opening.id} context={tutorContext} />
    </div>
  );
}
