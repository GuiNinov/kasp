import { useLayoutEffect, useRef, useState } from "react";
import { ChessBoard } from "react-chessboard-ui";
import type { MoveData } from "react-chessboard-ui";
import "react-chessboard-ui/dist/index.css";
import type { Side } from "../types";

interface Props {
  /** Position to display, as a FEN string. */
  fen: string;
  /** Which colour sits at the bottom. */
  orientation: Side;
  /** Whether the user can move pieces. Default true. */
  interactive?: boolean;
  /** Restrict which colour the user may move (the side they're learning). */
  playerColor?: Side;
  /** Fired when the user makes a (legal) move; receives the move + resulting FEN. */
  onUserMove?: (data: MoveData) => void;
  /** Draw a hint arrow between two algebraic squares, e.g. ["d2", "d4"]. */
  arrow?: [string, string];
  /** Extra (e.g. tutor-suggested) arrows, drawn in a distinct colour. */
  arrows?: [string, string][];
  /** Thumbnail mode: drop the coordinate labels and fill the container. */
  compact?: boolean;
}

// The library renders fixed 92px squares; we scale the whole board to fit.
const NATURAL = 8 * 92;
const GUTTER = 18; // px reserved for coordinate labels

// Algebraic square -> the library's CellPos: [fileIndex, 8 - rank].
// Arrows aren't auto-flipped for a reversed board, so we rotate them ourselves.
function squareToPos(square: string, reversed: boolean): [number, number] {
  let x = square.charCodeAt(0) - 97;
  let y = 8 - Number(square[1]);
  if (reversed) {
    x = 7 - x;
    y = 7 - y;
  }
  return [x, y];
}

function arrowPos([from, to]: [string, string], reversed: boolean) {
  return { start: squareToPos(from, reversed), end: squareToPos(to, reversed) };
}

/**
 * Controlled board wrapper around react-chessboard-ui, with coordinate labels.
 * The library keeps its own engine, so we treat it as fully controlled: the
 * board is keyed by the FEN plus a move-nonce, so after every user move it
 * remounts to whatever FEN the parent decides — applying it (accepted) or
 * snapping back (rejected). Colours are themed in styles.css.
 */
export function Board({
  fen,
  orientation,
  interactive = true,
  playerColor,
  onUserMove,
  arrow,
  arrows,
  compact = false,
}: Props) {
  const [nonce, setNonce] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(compact ? 0.2 : 1);
  const gutter = compact ? 0 : GUTTER;

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, (el.clientWidth - gutter) / NATURAL));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gutter]);

  const reversed = orientation === "black";
  const px = NATURAL * scale;
  const arrowDefs = [
    ...(arrow ? [{ ...arrowPos(arrow, reversed), color: "#2f8f57" }] : []),
    ...(arrows ?? []).map((a) => ({ ...arrowPos(a, reversed), color: "#d8b24a" })),
  ];
  // Interactive boards remount per move (so a rejected move snaps back).
  // View-only boards keep a stable key so FEN changes animate the pieces.
  const boardKey = interactive ? `${fen}#${nonce}` : `view-${orientation}`;
  const ranks = reversed ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const files = (reversed ? "hgfedcba" : "abcdefgh").split("");

  return (
    <div className={`board-frame ${compact ? "board-frame--compact" : ""}`} ref={frameRef}>
      {!compact && (
        <div className="board-ranks" style={{ height: px }}>
          {ranks.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>
      )}

      <div className="board" style={{ width: px, height: px }}>
        <div className="board__scale" style={{ transform: `scale(${scale})` }}>
          <ChessBoard
            key={boardKey}
            FEN={fen}
            reversed={reversed}
            viewOnly={!interactive}
            playerColor={playerColor}
            arrows={arrowDefs.length ? arrowDefs : undefined}
            onChange={(data) => {
              onUserMove?.(data);
              setNonce((n) => n + 1);
            }}
            onEndGame={() => {}}
          />
        </div>
      </div>

      {!compact && (
        <div className="board-files" style={{ width: px }}>
          {files.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
      )}
    </div>
  );
}
