import { useMemo, useState } from "react";
import type { OpeningSummary, Side } from "../types";
import { difficultyOf } from "../catalogueMeta";
import { useRepertoire } from "../useRepertoire";

interface Props {
  openings: OpeningSummary[];
  loading: boolean;
  onChoose: (id: string) => void;
}

type Filter = "all" | Side;

export function OpeningList({ openings, loading, onChoose }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const { ids, has, toggle } = useRepertoire();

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

  const repertoire = openings.filter((o) => ids.includes(o.id));
  const beginners = openings.filter((o) => difficultyOf(o.id) === "beginner").map((o) => o.name);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "white", label: "White" },
    { key: "black", label: "Black" },
  ];

  const card = (o: OpeningSummary) => {
    const diff = difficultyOf(o.id);
    const starred = has(o.id);
    return (
      <div
        key={o.id}
        className="opening-card"
        role="button"
        tabIndex={0}
        aria-disabled={loading}
        onClick={() => onChoose(o.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onChoose(o.id);
          }
        }}
      >
        <button
          className={`star ${starred ? "is-on" : ""}`}
          title={starred ? "In your repertoire" : "Add to your repertoire"}
          aria-label={starred ? "Remove from repertoire" : "Add to repertoire"}
          aria-pressed={starred}
          onClick={(e) => {
            e.stopPropagation();
            toggle(o.id);
          }}
        >
          <span aria-hidden>★</span>
        </button>
        <div className="opening-card__head">
          <span className="opening-card__eco">{o.eco}</span>
        </div>
        <span className="opening-card__name">{o.name}</span>
        <p className="opening-card__desc">{o.description}</p>
        <div className="opening-card__meta">
          <span className="opening-card__tags">
            <span className={`pill pill--${o.side}`}>{o.side}</span>
            <span className={`tag tag--${diff}`}>{diff}</span>
          </span>
          <span className="opening-card__cta">Study →</span>
        </div>
      </div>
    );
  };

  return (
    <div className="catalogue">
      <div className="catalogue__intro">
        <p className="eyebrow">The repertoire</p>
        <h2>Choose an opening to study</h2>
        <p>
          Star the openings you want to own — they'll collect into your repertoire. Each entry
          is classified by ECO code and difficulty.
        </p>
      </div>

      {repertoire.length > 0 && (
        <section className="catalogue__section">
          <p className="eyebrow">Your repertoire</p>
          <div className="opening-grid">{repertoire.map(card)}</div>
        </section>
      )}

      <section className="catalogue__section">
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

        {repertoire.length === 0 && (
          <p className="muted catalogue__hint">
            New here? Star a few to build your repertoire — beginner-friendly picks: {beginners.join(", ")}.
          </p>
        )}

        {shown.length === 0 ? (
          <p className="muted catalogue__empty">No openings match “{query}”.</p>
        ) : (
          <div className="opening-grid">{shown.map(card)}</div>
        )}
      </section>
    </div>
  );
}
