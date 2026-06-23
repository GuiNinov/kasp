import { useMemo, useState } from "react";
import type { OpeningSummary, Side } from "../types";

interface Props {
  openings: OpeningSummary[];
  loading: boolean;
  onChoose: (id: string) => void;
}

type Filter = "all" | Side;

export function OpeningList({ openings, loading, onChoose }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return openings.filter((o) => {
      if (filter !== "all" && o.side !== filter) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.eco.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
      );
    });
  }, [openings, query, filter]);

  if (openings.length === 0) {
    return <p className="muted">Loading openings…</p>;
  }

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "white", label: "White" },
    { key: "black", label: "Black" },
  ];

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

      <div className="catalogue__controls">
        <input
          className="search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search openings, ECO codes…"
        />
        <div className="filter-chips">
          {filters.map((f) => (
            <button
              key={f.key}
              className={`filter-chip ${filter === f.key ? "is-active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="muted catalogue__empty">No openings match “{query}”.</p>
      ) : (
        <div className="opening-grid">
          {shown.map((o) => (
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
      )}
    </div>
  );
}
