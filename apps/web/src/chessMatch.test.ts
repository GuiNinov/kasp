import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { moveReaches, placement } from "./chessMatch";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function fenAfter(san: string): string {
  const c = new Chess(START);
  c.move(san);
  return c.fen();
}

describe("placement", () => {
  it("returns the first FEN field", () => {
    expect(placement(START)).toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR");
  });
});

describe("moveReaches", () => {
  it("is true when the SAN reaches the target placement", () => {
    expect(moveReaches(START, "e4", placement(fenAfter("e4")))).toBe(true);
  });
  it("is false for a different move", () => {
    expect(moveReaches(START, "d4", placement(fenAfter("e4")))).toBe(false);
  });
  it("is false for an illegal move", () => {
    expect(moveReaches(START, "Qh5", placement(fenAfter("e4")))).toBe(false);
  });
});
