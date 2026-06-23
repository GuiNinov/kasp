import { useEffect, useState } from "react";
import { api } from "./api";
import type { Opening, OpeningSummary } from "./types";
import { OpeningList } from "./components/OpeningList";
import { OpeningSession } from "./components/OpeningSession";
import { NotationGuide } from "./components/NotationGuide";
import { useReview } from "./useReview";

export default function App() {
  const [openings, setOpenings] = useState<OpeningSummary[]>([]);
  const [selected, setSelected] = useState<Opening | null>(null);
  const [guide, setGuide] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { dueNow } = useReview();
  const due = dueNow();

  useEffect(() => {
    api.listOpenings().then(setOpenings).catch((e) => setError(String(e)));
  }, []);

  async function choose(id: string) {
    setLoading(true);
    setError(null);
    try {
      setSelected(await api.getOpening(id));
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <button
          className="brand"
          onClick={() => {
            setSelected(null);
            setGuide(false);
          }}
        >
          <p className="eyebrow">Opening study</p>
          <span className="brand__mark">
            <h1>Kasp</h1>
            <span className="brand__king">♚</span>
          </span>
        </button>
        <div className="app__nav">
          <p className="brand__tag">
            Learn the ideas behind the great openings — then drill them until they're yours.
          </p>
          <button className="navlink" onClick={() => setGuide(true)}>
            How to read moves
          </button>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <main>
        {guide ? (
          <NotationGuide onBack={() => setGuide(false)} />
        ) : selected ? (
          <OpeningSession opening={selected} onExit={() => setSelected(null)} />
        ) : (
          <>
            {due.length > 0 && (
              <section className="review-due">
                <p className="eyebrow">Due for review · {due.length}</p>
                <div className="review-due__list">
                  {due.map((r) => (
                    <button key={`${r.openingId}/${r.variantId}`} className="review-due__item" onClick={() => choose(r.openingId)}>
                      <span className="review-due__name">{r.variantName}</span>
                      <span className="review-due__meta">
                        {r.openingName} · {r.milestoneName}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            <OpeningList openings={openings} loading={loading} onChoose={choose} />
          </>
        )}
      </main>
    </div>
  );
}
