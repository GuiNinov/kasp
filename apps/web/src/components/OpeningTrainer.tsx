import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { MoveData } from "react-chessboard-ui";
import type { Opening, OpeningNode } from "../types";
import { buildPracticeTree } from "../openingGraph";
import { Board } from "./Board";

interface Props {
  opening: Opening;
  onBack: () => void;
}

/** Piece-placement field of a FEN (everything before the first space). */
function placement(fen: string): string {
  return fen.split(" ")[0];
}

export function OpeningTrainer({ opening, onBack }: Props) {
  const tree = useMemo(() => buildPracticeTree(opening), [opening]);
  const game = useRef(new Chess());
  const node = useRef<OpeningNode>(tree);
  const [fen, setFen] = useState(game.current.fen());
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<"" | "success" | "error">("");
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const [explain, setExplain] = useState(false);
  // Bump to force a re-render after mutating the game/node refs.
  const [, setTick] = useState(0);

  const studentSide = opening.side;

  function isStudentTurn(): boolean {
    return (game.current.turn() === "w") === (studentSide === "white");
  }

  /** Play the opponent's modeled replies until it's the student's turn again. */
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
    advanceOpponent(); // e.g. White's first move when you play Black
    setFen(game.current.fen());
    setTone("");
    setHint(false);
    setExplain(false);
    if (node.current.children.length === 0) {
      setDone(true);
      setMessage("This line has no moves for you to play.");
    } else {
      setDone(false);
      setMessage("Your move — find the book continuation.");
    }
    setTick((t) => t + 1);
  }

  // (Re)start whenever the opening changes.
  useEffect(start, [opening]);

  /**
   * The user made a (legal) move. The board reports the resulting position;
   * we accept it if its placement matches one of the book continuations,
   * otherwise the board remounts and snaps back.
   */
  function onUserMove(data: MoveData) {
    if (done || node.current.children.length === 0 || !isStudentTurn()) return;
    setHint(false);
    setExplain(false);

    const reached = placement(data.FEN ?? "");
    const match = node.current.children.find((c) => {
      const probe = new Chess(game.current.fen());
      try {
        probe.move(c.san ?? "");
      } catch {
        return false;
      }
      return placement(probe.fen()) === reached;
    });

    if (!match) {
      setTone("error");
      setMessage("That's not the book move here — try again.");
      setTick((t) => t + 1); // remount the board back to the current position
      return;
    }

    game.current.move(match.san ?? "");
    node.current = match;
    const playedSan = match.san ?? "";
    const reply = advanceOpponent();
    setFen(game.current.fen());

    let msg = `✓ ${playedSan} — ${match.note}`;
    const lastReply = reply[reply.length - 1];
    if (lastReply) {
      msg += `  ·  Opponent: ${lastReply.san} — ${lastReply.note}`;
    }

    if (node.current.children.length === 0) {
      setDone(true);
      setTone("success");
      setMessage("Line complete — well played. Reset to drill it again (the opponent may vary).");
    } else {
      setTone("success");
      setMessage(msg);
    }
    setTick((t) => t + 1);
  }

  // The next book move (for the hint arrow and explanation). The main child.
  const nextHint = useMemo(() => {
    if (done || !isStudentTurn() || node.current.children.length === 0) return null;
    const child = node.current.children[0];
    try {
      const probe = new Chess(game.current.fen());
      const mv = probe.move(child.san ?? "");
      return { from: mv.from as string, to: mv.to as string, note: child.note };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, done]);

  const hintArrow: [string, string] | undefined =
    hint && nextHint ? [nextHint.from, nextHint.to] : undefined;

  // Build the score sheet from the moves actually played this game.
  const history = game.current.history();
  const studentToMove = !done && node.current.children.length > 0 && isStudentTurn();
  const pendingPly = studentToMove ? history.length : -1;

  const rows: { no: number; white?: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({ no: i / 2 + 1, white: history[i], black: history[i + 1] });
  }
  if (pendingPly >= 0) {
    const no = Math.floor(pendingPly / 2) + 1;
    if (pendingPly % 2 === 0) {
      rows.push({ no, white: "?", black: undefined });
    } else {
      rows[rows.length - 1] = { ...rows[rows.length - 1], black: "?" };
    }
  }

  function ply(text?: string) {
    if (text === undefined) return <span className="scoresheet__ply">·</span>;
    const pending = text === "?";
    return (
      <span className={`scoresheet__ply ${pending ? "is-current" : "is-done"}`}>{text}</span>
    );
  }

  return (
    <div className="trainer">
      <div className="trainer__board">
        <Board
          fen={fen}
          orientation={studentSide}
          interactive={!done}
          playerColor={studentSide}
          onUserMove={onUserMove}
          arrow={hintArrow}
        />
        <p className="muted board__hint">
          Drag a piece to move. The opponent may vary — answer what's played.
        </p>
      </div>

      <aside className="trainer__panel">
        <button className="link panel__back" onClick={onBack}>
          ← Back
        </button>
        <div className="trainer__head">
          <p className="eyebrow">{opening.eco} · Practice</p>
          <h2>{opening.name}</h2>
        </div>
        <div className="trainer__tags">
          <span className={`pill pill--${studentSide}`}>Play as {studentSide}</span>
          <span className="muted">{done ? "Line complete" : "In progress"}</span>
        </div>
        <p className="trainer__desc">{opening.description}</p>

        <div className={`message ${tone === "success" ? "message--success" : ""} ${tone === "error" ? "message--error" : ""}`}>
          {message}
        </div>

        {!done && (
          <div className="hint-bar">
            <button
              className={`hint-btn ${hint ? "is-active" : ""}`}
              onClick={() => setHint((h) => !h)}
              disabled={!nextHint}
              title="Show the next move as an arrow on the board"
            >
              <span aria-hidden>↗</span> See movement
            </button>
            <button
              className={`hint-btn ${explain ? "is-active" : ""}`}
              onClick={() => setExplain((e) => !e)}
              disabled={!nextHint}
              title="Explain why this move matters"
            >
              <span aria-hidden>ⓘ</span> Explain
            </button>
          </div>
        )}

        {explain && nextHint && (
          <div className="hint-explain">
            <span className="hint-explain__label">Why this move</span>
            <p>{nextHint.note}</p>
          </div>
        )}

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

        <button className="btn btn--ghost" onClick={start}>
          Reset line
        </button>
      </aside>
    </div>
  );
}
