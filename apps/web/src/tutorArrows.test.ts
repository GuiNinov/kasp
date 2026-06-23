import { describe, it, expect } from "vitest";
import { parseArrows, stripArrows } from "./tutorArrows";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("stripArrows", () => {
  it("removes a trailing ARROWS directive", () => {
    expect(stripArrows("Play d4 to take the centre.\nARROWS: d4 Nf3")).toBe(
      "Play d4 to take the centre."
    );
  });
  it("leaves text without a directive untouched", () => {
    expect(stripArrows("Just prose, no moves.")).toBe("Just prose, no moves.");
  });
});

describe("parseArrows", () => {
  it("converts legal SAN to from/to squares", () => {
    expect(parseArrows("...\nARROWS: e4 Nf3", START)).toEqual([
      ["e2", "e4"],
      ["g1", "f3"],
    ]);
  });
  it("drops illegal and garbage tokens", () => {
    // O-O is illegal at the start; zz9 is garbage; e4 is legal.
    expect(parseArrows("ARROWS: e4 zz9 O-O", START)).toEqual([["e2", "e4"]]);
  });
  it("returns nothing without a directive", () => {
    expect(parseArrows("no suggestions here", START)).toEqual([]);
  });
});
