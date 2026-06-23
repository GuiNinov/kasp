import { describe, it, expect } from "vitest";
import type { Opening } from "./types";
import { buildTree, fullLine, lineEndFen } from "./openingGraph";

const opening: Opening = {
  id: "t",
  name: "Test",
  eco: "A00",
  side: "white",
  description: "",
  setup: [
    { san: "d4", note: "" },
    { san: "d5", note: "" },
    { san: "c4", note: "" },
  ],
  milestones: [
    {
      id: "m",
      name: "M",
      summary: "",
      variants: [
        { id: "v1", name: "V1", summary: "", moves: [{ san: "e6", note: "" }, { san: "Nc3", note: "" }] },
        { id: "v2", name: "V2", summary: "", moves: [{ san: "c6", note: "" }, { san: "Nf3", note: "" }] },
      ],
    },
  ],
};

describe("fullLine", () => {
  it("is the setup followed by the variant moves", () => {
    expect(fullLine(opening, opening.milestones[0].variants[0]).map((m) => m.san)).toEqual([
      "d4",
      "d5",
      "c4",
      "e6",
      "Nc3",
    ]);
  });
});

describe("lineEndFen", () => {
  it("returns the position after the whole line", () => {
    const fen = lineEndFen(opening, opening.milestones[0].variants[0]);
    // White to move after 5 plies (…Nc3 was White's, so it's Black's move).
    expect(fen.split(" ")[1]).toBe("b");
    expect(fen.split(" ")[0]).toContain("/");
  });
});

describe("buildTree", () => {
  it("merges the shared setup and branches where lines diverge", () => {
    const root = buildTree(opening, opening.milestones[0].variants);
    expect(root.children.map((c) => c.san)).toEqual(["d4"]);
    let node = root.children[0];
    for (const san of ["d5", "c4"]) {
      expect(node.children.map((c) => c.san)).toEqual([san]);
      node = node.children[0];
    }
    // After c4 the two variants diverge.
    expect(node.children.map((c) => c.san).sort()).toEqual(["c6", "e6"]);
  });
});
