import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { MoveData } from "react-chessboard-ui";
import type { Milestone, Opening, Side, Variant } from "../types";
import type { TutorContext } from "../api";
import { fullLine, lineEndFen } from "../openingGraph";
import { evaluate, stopEngine, type EvalUpdate } from "../engine";
import { Board } from "./Board";
import { EvalBar } from "./EvalBar";
import { TutorChat } from "./TutorChat";

function fmtEval(cp: number | null, mate: number | null): string | undefined {
  if (mate !== null) return `mate in ${Math.abs(mate)} for ${mate >= 0 ? "White" : "Black"}`;
  if (cp === null) return undefined;
  const p = cp / 100;
  return `${p > 0 ? "+" : ""}${p.toFixed(1)}`;
}

interface Props {
  opening: Opening;
  milestone: Milestone;
  variant: Variant;
  onBack: () => void;
}

const SUGGESTIONS = [
  "What should I consider here?",
  "Show me a good plan",
  "What are the candidate moves?",
];

/**
 * Free exploration from the end of a line, side-by-side with the tutor. The
 * student plays any move; the tutor sees the live position and can draw its
 * suggestions as arrows. Playing a move clears the arrows.
 */
export function TutorExplore({ opening, milestone, variant, onBack }: Props) {
  const startFen = useMemo(() => lineEndFen(opening, variant), [opening, variant]);
  const lessonLine = useMemo(() => fullLine(opening, variant).map((m) => m.san), [opening, variant]);

  const game = useRef(new Chess(startFen));
  const [fen, setFen] = useState(startFen);
  const [arrows, setArrows] = useState<[string, string][]>([]);
  const [orientation, setOrientation] = useState<Side>(opening.side);
  const [ev, setEv] = useState<EvalUpdate | null>(null);

  // Keep a live Stockfish eval of the current position.
  useEffect(() => {
    let cancelled = false;
    setEv(null);
    evaluate(fen, { depth: 12, onUpdate: (u) => !cancelled && setEv(u) });
    return () => {
      cancelled = true;
      stopEngine();
    };
  }, [fen]);

  function onUserMove(data: MoveData) {
    if (!data.FEN) return;
    game.current = new Chess(data.FEN);
    setFen(data.FEN);
    setArrows([]); // a fresh move clears the tutor's suggestions
  }

  const sign = game.current.turn() === "w" ? 1 : -1;
  const whiteCp = ev?.scoreCp != null ? ev.scoreCp * sign : null;
  const whiteMate = ev?.mate != null ? ev.mate * sign : null;
  const bestSan = useMemo(() => {
    const uci = ev?.bestMove;
    if (!uci) return undefined;
    try {
      const r = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: "q" });
      return r?.san;
    } catch {
      return undefined;
    }
  }, [ev?.bestMove, fen]);

  const context: TutorContext = {
    opening_name: opening.name,
    eco: opening.eco,
    side: opening.side,
    description: opening.description,
    milestone: milestone.name,
    variant: variant.name,
    fen,
    line_so_far: [...lessonLine, ...game.current.history()],
    allow_arrows: true,
    engine_eval: fmtEval(whiteCp, whiteMate),
    engine_best: bestSan,
  };

  return (
    <div className="explore-tutor">
      <div className="trainer__board">
        <button className="link panel__back" onClick={onBack}>
          ← Back to the lesson
        </button>
        <div className="explore-board">
          <EvalBar whiteCp={whiteCp} whiteMate={whiteMate} />
          <Board fen={fen} orientation={orientation} onUserMove={onUserMove} arrows={arrows} />
        </div>
        <div className="hint-bar">
          <button className="hint-btn" onClick={() => setArrows([])} disabled={!arrows.length}>
            Clear arrows
          </button>
          <button className="hint-btn" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
            ⇅ Flip
          </button>
          <button
            className="hint-btn"
            onClick={() => {
              game.current = new Chess(startFen);
              setFen(startFen);
              setArrows([]);
            }}
          >
            Reset to line
          </button>
        </div>
        <p className="muted board__hint">
          Play any move and ask the tutor — it sees the board and can draw its ideas as arrows.
        </p>
      </div>

      <TutorChat key={variant.id} context={context} onSuggest={setArrows} suggestions={SUGGESTIONS} />
    </div>
  );
}
