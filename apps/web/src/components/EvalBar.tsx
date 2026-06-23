interface Props {
  /** Centipawns from White's perspective, or null while thinking. */
  whiteCp: number | null;
  /** Moves to mate from White's perspective (positive = White mates). */
  whiteMate: number | null;
}

/** Map a centipawn score to a 0–1 fill (White share), via a soft curve. */
function fill(cp: number): number {
  return 1 / (1 + Math.exp(-cp / 320));
}

export function EvalBar({ whiteCp, whiteMate }: Props) {
  let whiteShare = 0.5;
  let label = "0.0";

  if (whiteMate !== null) {
    whiteShare = whiteMate > 0 ? 1 : 0;
    label = `M${Math.abs(whiteMate)}`;
  } else if (whiteCp !== null) {
    whiteShare = fill(whiteCp);
    const pawns = whiteCp / 100;
    label = `${pawns > 0 ? "+" : ""}${pawns.toFixed(1)}`;
  }

  return (
    <div className="evalbar" title="Engine evaluation (White's perspective)">
      <div className="evalbar__white" style={{ height: `${whiteShare * 100}%` }} />
      <span className={`evalbar__label ${whiteShare >= 0.5 ? "is-white" : "is-black"}`}>{label}</span>
    </div>
  );
}
