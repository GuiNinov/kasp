import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { Opening } from "../types";

interface Props {
  opening: Opening;
  onBack: () => void;
}

/** Strip check/mate/annotation glyphs so SAN comparison is forgiving. */
function normalizeSan(san: string): string {
  return san.replace(/[+#!?]/g, "");
}

export function OpeningTrainer({ opening, onBack }: Props) {
  const game = useRef(new Chess());
  const [fen, setFen] = useState(game.current.fen());
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const studentSide = opening.side;
  const orientation = studentSide;

  // (Re)start the lesson whenever the opening changes.
  useEffect(() => {
    const fresh = new Chess();
    game.current = fresh;

    // Auto-play any opponent moves that come before the student's first turn
    // (e.g. White's 1st move when the student is learning a Black opening).
    let i = 0;
    while (i < opening.moves.length && opening.moves[i].side !== studentSide) {
      fresh.move(opening.moves[i].san);
      i += 1;
    }

    setFen(fresh.fen());
    setStep(i);
    setDone(false);
    setMessage(
      i < opening.moves.length
        ? `Your move. ${describeNext(opening, i)}`
        : "This line has no moves for you to play."
    );
  }, [opening, studentSide]);

  function describeNext(o: Opening, index: number): string {
    return index < o.moves.length ? `Find the book move.` : "Line complete!";
  }

  function onPieceDrop(source: string, target: string): boolean {
    if (done || step >= opening.moves.length) return false;

    const expected = opening.moves[step];
    if (expected.side !== studentSide) return false; // not your turn

    let result;
    try {
      result = game.current.move({ from: source, to: target, promotion: "q" });
    } catch {
      setMessage("That's not a legal move.");
      return false;
    }
    if (!result) return false;

    if (normalizeSan(result.san) !== normalizeSan(expected.san)) {
      game.current.undo();
      setMessage(`Not the book move — try again. (Looking for ${studentSide}'s plan.)`);
      return false;
    }

    // Correct! Advance, then auto-play the opponent's reply.
    let next = step + 1;
    setMessage(`✓ ${expected.san} — ${expected.note}`);

    while (next < opening.moves.length && opening.moves[next].side !== studentSide) {
      game.current.move(opening.moves[next].san);
      next += 1;
    }

    setFen(game.current.fen());
    setStep(next);

    if (next >= opening.moves.length) {
      setDone(true);
      setMessage(`🎉 You've completed the ${opening.name}! Press Reset to drill it again.`);
    }
    return true;
  }

  function reset() {
    // Re-run the mount effect logic by nudging a fresh game.
    const fresh = new Chess();
    game.current = fresh;
    let i = 0;
    while (i < opening.moves.length && opening.moves[i].side !== studentSide) {
      fresh.move(opening.moves[i].san);
      i += 1;
    }
    setFen(fresh.fen());
    setStep(i);
    setDone(false);
    setMessage(`Your move. ${describeNext(opening, i)}`);
  }

  const progress = useMemo(
    () => `${step} / ${opening.moves.length}`,
    [step, opening.moves.length]
  );

  return (
    <div className="trainer">
      <div className="trainer__board">
        <Chessboard
          position={fen}
          onPieceDrop={onPieceDrop}
          boardOrientation={orientation}
          boardWidth={420}
        />
      </div>

      <aside className="trainer__panel">
        <button className="link" onClick={onBack}>
          ← All openings
        </button>
        <h2>{opening.name}</h2>
        <div className="trainer__tags">
          <span className="badge">{opening.eco}</span>
          <span className={`pill pill--${opening.side}`}>Play as {opening.side}</span>
          <span className="muted">Progress {progress}</span>
        </div>
        <p className="trainer__desc">{opening.description}</p>

        <div className={`message ${done ? "message--success" : ""}`}>{message}</div>

        <ol className="movelist">
          {opening.moves.map((m, i) => (
            <li
              key={i}
              className={i < step ? "movelist__done" : i === step ? "movelist__current" : ""}
            >
              <span className={`dot dot--${m.side}`} />
              {i < step ? m.san : "•••"}
            </li>
          ))}
        </ol>

        <button className="btn" onClick={reset}>
          Reset
        </button>
      </aside>
    </div>
  );
}
