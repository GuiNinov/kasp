import type { OpeningSummary } from "../types";

interface Props {
  openings: OpeningSummary[];
  loading: boolean;
  onChoose: (id: string) => void;
}

export function OpeningList({ openings, loading, onChoose }: Props) {
  if (openings.length === 0) {
    return <p className="muted">Loading openings…</p>;
  }

  return (
    <div className="opening-list">
      <h2>Choose an opening</h2>
      <div className="opening-grid">
        {openings.map((o) => (
          <button
            key={o.id}
            className="opening-card"
            disabled={loading}
            onClick={() => onChoose(o.id)}
          >
            <div className="opening-card__head">
              <span className="opening-card__name">{o.name}</span>
              <span className="badge">{o.eco}</span>
            </div>
            <p className="opening-card__desc">{o.description}</p>
            <div className="opening-card__meta">
              <span className={`pill pill--${o.side}`}>Play as {o.side}</span>
              <span className="muted">{o.move_count} moves</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
