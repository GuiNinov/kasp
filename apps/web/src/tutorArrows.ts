import { Chess } from "chess.js";

/** Remove the machine-readable ARROWS directive from displayed tutor text. */
export function stripArrows(text: string): string {
  return text.replace(/\s*ARROWS:[^\n]*$/im, "").trimEnd();
}

/**
 * Parse an "ARROWS: Nf3 c3" (SAN) directive into [from, to] square pairs,
 * validating each move against `fen` so illegal / hallucinated tokens drop.
 */
export function parseArrows(text: string, fen: string): [string, string][] {
  const m = text.match(/ARROWS:\s*([^\n]+)/i);
  if (!m) return [];
  const out: [string, string][] = [];
  for (const token of m[1].trim().split(/[\s,]+/).filter(Boolean)) {
    try {
      const res = new Chess(fen).move(token);
      if (res) out.push([res.from, res.to]);
    } catch {
      /* skip illegal/garbage tokens */
    }
    if (out.length >= 3) break;
  }
  return out;
}
