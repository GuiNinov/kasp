import { Chess } from "chess.js";
import type { Move, Opening, OpeningNode, Side, Variant } from "./types";

/** The full line for a variant: the shared setup followed by its moves. */
export function fullLine(opening: Opening, variant: Variant): Move[] {
  return [...opening.setup, ...variant.moves];
}

/** FEN of the position at the end of a variant's main line (for diagrams). */
export function lineEndFen(opening: Opening, variant: Variant): string {
  const chess = new Chess();
  for (const m of fullLine(opening, variant)) {
    try {
      chess.move(m.san);
    } catch {
      /* ignore */
    }
  }
  return chess.fen();
}

/** Side to move for a 0-based ply index (White starts). */
export function sideAtPly(plyIndex: number): Side {
  return plyIndex % 2 === 0 ? "white" : "black";
}

/** Pretty move label, e.g. "3. Bg5" or "3… Nf6". */
export function moveLabel(plyIndex: number, san: string): string {
  const number = Math.floor(plyIndex / 2) + 1;
  return sideAtPly(plyIndex) === "white" ? `${number}. ${san}` : `${number}… ${san}`;
}

/**
 * Merge every variant's full line into one tree — the graph the Practice
 * trainer walks. Shared prefixes (the setup, common move orders) collapse into
 * shared nodes; branch points become nodes with several children.
 */
/** Merge a chosen set of variant lines into one practice tree. */
export function buildTree(opening: Opening, variants: Variant[]): OpeningNode {
  const root: OpeningNode = { note: "", children: [] };
  for (const v of variants) {
    let node = root;
    for (const mv of fullLine(opening, v)) {
      let child = node.children.find((c) => c.san === mv.san);
      if (!child) {
        child = { san: mv.san, note: mv.note, children: [] };
        node.children.push(child);
      }
      node = child;
    }
  }
  return root;
}

/** All variant lines in an opening, merged into one tree. */
export function buildPracticeTree(opening: Opening): OpeningNode {
  return buildTree(opening, opening.milestones.flatMap((m) => m.variants));
}

/** The opponent's branching move for a variant (its first move after setup). */
export function triggerSan(variant: Variant): string {
  return variant.moves[0]?.san ?? "";
}
