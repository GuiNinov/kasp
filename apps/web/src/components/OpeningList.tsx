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
    <div className="catalogue">
      <div className="catalogue__intro">
        <p className="eyebrow">The repertoire</p>
        <h2>Choose an opening to study</h2>
        <p>
          Each entry is classified by its ECO code. Start with a guided lesson, then
          practice the line against the book.
        </p>
      </div>
      <div className="opening-grid">
        {openings.map((o) => (
          <button
            key={o.id}
            className="opening-card"
            disabled={loading}
            onClick={() => onChoose(o.id)}
          >
            <div className="opening-card__head">
              <span className="opening-card__eco">{o.eco}</span>
              <span className={`pill pill--${o.side}`}>{o.side}</span>
            </div>
            <span className="opening-card__name">{o.name}</span>
            <p className="opening-card__desc">{o.description}</p>
            <div className="opening-card__meta">
              <span className="muted">
                {o.milestone_count} milestones · {o.variant_count} lines
              </span>
              <span className="opening-card__cta">Study →</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
