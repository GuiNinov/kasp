import { Chess } from "chess.js";

/** Piece-placement field of a FEN (everything before the first space). */
export function placement(fen: string): string {
  return fen.split(" ")[0];
}

/** Does playing `san` from `fen` reach the placement `target`? */
export function moveReaches(fen: string, san: string, target: string): boolean {
  try {
    const probe = new Chess(fen);
    probe.move(san);
    return placement(probe.fen()) === target;
  } catch {
    return false;
  }
}
