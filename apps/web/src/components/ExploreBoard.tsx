import { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { MoveData } from "react-chessboard-ui";
import type { Side } from "../types";
import { Board } from "./Board";
import { EvalBar } from "./EvalBar";
import { evaluate, stopEngine, uciToSquares, type EvalUpdate } from "../engine";

interface Props {
  initialFen: string;
  orientation: Side;
  onBack: () => void;
}

function evalText(cp: number | null, mate: number | null): string {
  if (mate !== null) return `Mate in ${Math.abs(mate)} for ${mate >= 0 ? "White" : "Black"}`;
  if (cp === null) return "—";
  const p = cp / 100;
  return `${p > 0 ? "+" : ""}${p.toFixed(1)} — ${cp >= 0 ? "White" : "Black"} is better`;
}

/** Free-play board with a live Stockfish evaluation and best-move arrow. */
export function ExploreBoard({ initialFen, orientation: initOrient, onBack }: Props) {
  const game = useRef(new Chess(initialFen));
  const [fen, setFen] = useState(initialFen);
  const [orientation, setOrientation] = useState<Side>(initOrient);
  const [ev, setEv] = useState<EvalUpdate | null>(null);
  const [thinking, setThinking] = useState(true);
  const [showBest, setShowBest] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setThinking(true);
    setEv(null);
    evaluate(fen, {
      depth: 14,
      onUpdate: (u) => {
        if (cancelled) return;
        setEv(u);
        if (u.done) setThinking(false);
      },
    });
    return () => {
      cancelled = true;
      stopEngine();
    };
  }, [fen]);

  function onUserMove(data: MoveData) {
    if (!data.FEN) return;
    game.current = new Chess(data.FEN);
    setFen(data.FEN);
  }

  const sign = game.current.turn() === "w" ? 1 : -1;
  const whiteCp = ev?.scoreCp != null ? ev.scoreCp * sign : null;
  const whiteMate = ev?.mate != null ? ev.mate * sign : null;
  const bestArrow = showBest ? uciToSquares(ev?.bestMove ?? null) : undefined;

  return (
    <div className="trainer">
      <div className="trainer__board">
        <div className="explore-board">
          <EvalBar whiteCp={whiteCp} whiteMate={whiteMate} />
          <Board fen={fen} orientation={orientation} onUserMove={onUserMove} arrow={bestArrow} />
        </div>
        <p className="muted board__hint">
          Play any legal move for either side. The engine evaluates the position live.
        </p>
      </div>

      <aside className="trainer__panel">
        <button className="link panel__back" onClick={onBack}>
          ← Back to practice
        </button>
        <div className="trainer__head">
          <p className="eyebrow">Analysis</p>
          <h2>Free exploration</h2>
        </div>

        <div className="message">
          {ev ? (
            <>
              <strong>{evalText(whiteCp, whiteMate)}</strong>{" "}
              <span className="muted">· depth {ev.depth}{thinking ? "…" : ""}</span>
              {ev.bestMove && <div className="muted" style={{ marginTop: 6 }}>Best move: {ev.bestMove}</div>}
            </>
          ) : (
            "Starting engine…"
          )}
        </div>

        <div className="hint-bar">
          <button className={`hint-btn ${showBest ? "is-active" : ""}`} onClick={() => setShowBest((v) => !v)}>
            <span aria-hidden>↗</span> Best move
          </button>
          <button className="hint-btn" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
            <span aria-hidden>⇅</span> Flip
          </button>
        </div>

        <button
          className="btn btn--ghost"
          onClick={() => {
            game.current = new Chess(initialFen);
            setFen(initialFen);
          }}
        >
          Reset position
        </button>
      </aside>
    </div>
  );
}
