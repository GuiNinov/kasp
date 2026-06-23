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
}

// The library renders fixed 92px squares; we scale the whole board to fit.
const NATURAL = 8 * 92;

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

/**
 * Controlled board wrapper around react-chessboard-ui. The library keeps its
 * own engine, so we treat it as fully controlled: the board is keyed by the
 * FEN plus a move-nonce, so after every user move it remounts to whatever FEN
 * the parent decides — applying it (accepted) or snapping back (rejected).
 * Colours are themed in styles.css; size is handled by a responsive scale.
 */
export function Board({ fen, orientation, interactive = true, playerColor, onUserMove, arrow }: Props) {
  const [nonce, setNonce] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / NATURAL));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="board" ref={wrapRef} style={{ height: NATURAL * scale }}>
      <div className="board__scale" style={{ transform: `scale(${scale})` }}>
        <ChessBoard
          key={`${fen}#${nonce}`}
          FEN={fen}
          reversed={orientation === "black"}
          viewOnly={!interactive}
          playerColor={playerColor}
          arrows={
            arrow
              ? [
                  {
                    start: squareToPos(arrow[0], orientation === "black"),
                    end: squareToPos(arrow[1], orientation === "black"),
                    color: "#2f8f57",
                  },
                ]
              : undefined
          }
          onChange={(data) => {
            onUserMove?.(data);
            setNonce((n) => n + 1);
          }}
          onEndGame={() => {}}
        />
      </div>
    </div>
  );
}
