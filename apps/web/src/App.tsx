import { useEffect, useState } from "react";
import { api } from "./api";
import type { Opening, OpeningSummary } from "./types";
import { OpeningList } from "./components/OpeningList";
import { OpeningTrainer } from "./components/OpeningTrainer";

export default function App() {
  const [openings, setOpenings] = useState<OpeningSummary[]>([]);
  const [selected, setSelected] = useState<Opening | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
        <h1 onClick={() => setSelected(null)}>Kasp ♟️</h1>
        <p>Learn chess openings, one move at a time.</p>
      </header>

      {error && <div className="error">{error}</div>}

      <main>
        {selected ? (
          <OpeningTrainer opening={selected} onBack={() => setSelected(null)} />
        ) : (
          <OpeningList
            openings={openings}
            loading={loading}
            onChoose={choose}
          />
        )}
      </main>
    </div>
  );
}
