import { useEffect, useState } from "react";
import type { Opening } from "../types";
import { OpeningLesson } from "./OpeningLesson";
import { OpeningTrainer } from "./OpeningTrainer";

interface Props {
  opening: Opening;
  /** Back to the catalogue. */
  onExit: () => void;
}

type Mode = "overview" | "learn" | "practice";

/** Per-opening hub: choose to learn (guided) or practice (hands-on). */
export function OpeningSession({ opening, onExit }: Props) {
  const [mode, setMode] = useState<Mode>("overview");

  // Reset to the hub whenever a different opening is opened.
  useEffect(() => setMode("overview"), [opening]);

  if (mode === "learn") {
    return (
      <OpeningLesson
        opening={opening}
        onPractice={() => setMode("practice")}
        onBack={() => setMode("overview")}
      />
    );
  }

  if (mode === "practice") {
    return <OpeningTrainer opening={opening} onBack={() => setMode("overview")} />;
  }

  return (
    <div className="overview">
      <button className="link panel__back" onClick={onExit}>
        ← All openings
      </button>
      <p className="eyebrow">{opening.eco} · Opening study</p>
      <h2>{opening.name}</h2>
      <div className="trainer__tags">
        <span className={`pill pill--${opening.side}`}>Play as {opening.side}</span>
        <span className="muted">
          {opening.milestones.length} milestones ·{" "}
          {opening.milestones.reduce((n, m) => n + m.variants.length, 0)} lines
        </span>
      </div>
      <p className="overview__desc">{opening.description}</p>

      <div className="overview__actions">
        <button className="action-card" onClick={() => setMode("learn")}>
          <span className="action-card__kicker">Guided</span>
          <span className="action-card__title">Learn the opening</span>
          <span className="action-card__sub">
            A narrated walkthrough of every move and the idea behind it.
          </span>
        </button>
        <button className="action-card" onClick={() => setMode("practice")}>
          <span className="action-card__kicker">Hands-on</span>
          <span className="action-card__title">Practice</span>
          <span className="action-card__sub">Play the line yourself against the book.</span>
        </button>
      </div>

      <p className="overview__tip">New to this opening? Start with the lesson.</p>
    </div>
  );
}
