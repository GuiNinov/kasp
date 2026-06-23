import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import type { Milestone, Opening, PracticeScope, Variant } from "../types";
import type { TutorContext } from "../api";
import { Board } from "./Board";
import { TutorChat } from "./TutorChat";
import { fullLine, moveLabel } from "../openingGraph";

interface Props {
  opening: Opening;
  milestone: Milestone;
  variant: Variant;
  onBack: () => void;
  onComplete: () => void;
  onPractice: (scope?: PracticeScope) => void;
  onNext?: () => void;
  nextName?: string;
}

/** Guided, narrated walkthrough of one variant line. */
export function LessonWalkthrough({
  opening,
  milestone,
  variant,
  onBack,
  onComplete,
  onPractice,
  onNext,
  nextName,
}: Props) {
  const line = useMemo(() => fullLine(opening, variant), [opening, variant]);
  const total = line.length;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [variant]);

  const frame = useMemo(() => {
    const chess = new Chess();
    let from: string | undefined;
    let to: string | undefined;
    for (let i = 0; i < step; i++) {
      const r = chess.move(line[i].san);
      from = r.from;
      to = r.to;
    }
    if (step === 0) {
      return { fen: chess.fen(), label: "The line", note: variant.summary, from: undefined, to: undefined };
    }
    const m = line[step - 1];
    return { fen: chess.fen(), label: moveLabel(step - 1, m.san), note: m.note, from, to };
  }, [line, step, variant]);

  useEffect(() => {
    if (!playing) return;
    if (step >= total) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setStep((s) => Math.min(s + 1, total)), 1500);
    return () => clearTimeout(id);
  }, [playing, step, total]);

  const atEnd = step === total;
  // Mark complete once the student reaches the end of the line.
  useEffect(() => {
    if (atEnd && total > 0) onComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atEnd, total]);

  const pct = total ? Math.round((step / total) * 100) : 0;

  const tutorContext: TutorContext = {
    opening_name: opening.name,
    eco: opening.eco,
    side: opening.side,
    description: opening.description,
    milestone: milestone.name,
    variant: variant.name,
    fen: frame.fen,
    line_so_far: line.slice(0, step).map((m) => m.san),
    current_move: step > 0 ? frame.label : undefined,
    current_note: step > 0 ? frame.note : undefined,
  };

  return (
    <div className="lesson-stage">
      <div className="trainer__board">
        <Board fen={frame.fen} orientation={opening.side} interactive={false} />
        <p className="muted board__hint">
          Watch and read along. Step with ◀ ▶, or press Play.
        </p>
      </div>

      <aside className="lesson trainer__panel">
        <button className="link panel__back" onClick={onBack}>
          ← {milestone.name}
        </button>
        <div className="trainer__head">
          <p className="eyebrow">{opening.eco} · {milestone.name}</p>
          <h2>{variant.name}</h2>
        </div>
        <div className="trainer__tags">
          <span className={`pill pill--${opening.side}`}>You play {opening.side}</span>
          <span className="muted">
            Move {step} / {total}
          </span>
        </div>

        <div className="progress">
          <div className="progress__bar" style={{ width: `${pct}%` }} />
        </div>

        <div className="lesson-card">
          <div className="lesson-card__label">{frame.label}</div>
          <p className="lesson-card__note">{frame.note}</p>
        </div>

        <div className="lesson-controls">
          <button
            className="btn btn--ghost"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(s - 1, 0));
            }}
            disabled={step === 0}
          >
            ◀ Prev
          </button>
          <button className="btn" onClick={() => setPlaying((p) => !p)} disabled={atEnd}>
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          <button
            className="btn btn--ghost"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(s + 1, total));
            }}
            disabled={atEnd}
          >
            Next ▶
          </button>
        </div>

        {atEnd && (
          <div className="lesson-done">
            <p>✓ {variant.name} complete.</p>
            {onNext && (
              <button className="btn" onClick={onNext}>
                Next line: {nextName} →
              </button>
            )}
            <button
              className={onNext ? "btn btn--ghost" : "btn"}
              onClick={() => onPractice({ variants: [variant], label: variant.name })}
            >
              Practice this line →
            </button>
            <button className="link" onClick={() => setStep(0)}>
              Replay this line
            </button>
          </div>
        )}
      </aside>

      <TutorChat key={opening.id} context={tutorContext} />
    </div>
  );
}
