import { useEffect, useMemo, useState } from "react";
import type { Milestone, Opening, PracticeScope, Side, Variant } from "../types";
import { useProgress } from "../useProgress";
import { lineEndFen, moveLabel, triggerSan } from "../openingGraph";
import { Board } from "./Board";
import { LessonReader } from "./LessonReader";
import { TutorExplore } from "./TutorExplore";

interface Props {
  opening: Opening;
  onPractice: (scope?: PracticeScope) => void;
  onBack: () => void;
}

/** The branching move shared by every variant in a milestone, if any. */
function commonTrigger(ms: Milestone): string | null {
  const first = triggerSan(ms.variants[0]);
  return ms.variants.every((v) => triggerSan(v) === first) ? first : null;
}

export function OpeningLesson({ opening, onPractice, onBack }: Props) {
  const { isDone, markDone } = useProgress();
  const [msId, setMsId] = useState<string | null>(null);
  const [varId, setVarId] = useState<string | null>(null);
  const [exploring, setExploring] = useState(false);

  const milestone = opening.milestones.find((m) => m.id === msId) ?? null;
  const variant = milestone?.variants.find((v) => v.id === varId) ?? null;

  // Always enter a line in the reader (not mid-exploration).
  useEffect(() => setExploring(false), [varId]);

  const allVariants = opening.milestones.flatMap((m) => m.variants);
  const completed = allVariants.filter((v) => isDone(opening.id, v.id)).length;

  // The key position for each chapter (end of its main line). Must run on every
  // render — keep it above the conditional returns (Rules of Hooks).
  const milestoneFen = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ms of opening.milestones) {
      map[ms.id] = lineEndFen(opening, ms.variants[0]);
    }
    return map;
  }, [opening]);

  // ── Variant: read the chapter, or explore it with the tutor ─
  if (milestone && variant) {
    if (exploring) {
      return (
        <TutorExplore
          opening={opening}
          milestone={milestone}
          variant={variant}
          onBack={() => setExploring(false)}
        />
      );
    }
    const idx = milestone.variants.findIndex((v) => v.id === variant.id);
    const next = milestone.variants[idx + 1];
    return (
      <LessonReader
        opening={opening}
        milestone={milestone}
        variant={variant}
        onBack={() => setVarId(null)}
        onComplete={() => markDone(opening.id, variant.id)}
        onPractice={onPractice}
        onExplore={() => setExploring(true)}
        onNext={next ? () => { setExploring(false); setVarId(next.id); } : undefined}
        nextName={next?.name}
      />
    );
  }

  // ── Milestone detail (variant list) ─────────────────────
  if (milestone) {
    const msDone = milestone.variants.filter((v) => isDone(opening.id, v.id)).length;
    return (
      <div className="lesson-page">
        <button className="link panel__back" onClick={() => setMsId(null)}>
          ← All milestones
        </button>
        <p className="eyebrow">{opening.eco} · Milestone</p>
        <h2 className="lesson-page__title">{milestone.name}</h2>
        <p className="lesson-page__summary">{milestone.summary}</p>
        <p className="muted lesson-page__count">
          {msDone} / {milestone.variants.length} lines studied
        </p>
        <button
          className="btn btn--ghost lesson-page__practice"
          onClick={() => onPractice({ variants: milestone.variants, label: milestone.name })}
        >
          Practice this milestone →
        </button>

        <div className="variant-grid">
          {milestone.variants.map((v) => (
            <VariantCard
              key={v.id}
              variant={v}
              fen={lineEndFen(opening, v)}
              orientation={opening.side}
              done={isDone(opening.id, v.id)}
              onClick={() => setVarId(v.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Overview: the opening's trunk + a chapter index ─────
  const opponent = opening.side === "white" ? "Black" : "White";
  return (
    <div className="lesson-page">
      <button className="link panel__back" onClick={onBack}>
        ← All openings
      </button>
      <p className="eyebrow">{opening.eco} · Learn</p>
      <h2 className="lesson-page__title">{opening.name}</h2>
      <p className="lesson-page__summary">{opening.description}</p>
      <p className="muted lesson-page__count">{completed} / {allVariants.length} lines studied</p>

      <div className="trunk">
        <p className="trunk__label">The opening so far</p>
        <div className="trunk__moves">
          {opening.setup.map((m, i) => (
            <span className="move-chip" key={i}>
              {moveLabel(i, m.san)}
            </span>
          ))}
        </div>
      </div>

      <p className="branch-intro">
        Then {opponent} chooses how to play — pick a chapter to study:
      </p>

      <div className="branch-list">
        {opening.milestones.map((ms) => {
          const trig = commonTrigger(ms);
          const total = ms.variants.length;
          const done = ms.variants.filter((v) => isDone(opening.id, v.id)).length;
          return (
            <button key={ms.id} className="branch" onClick={() => setMsId(ms.id)}>
              <span className="branch__diagram">
                <Board fen={milestoneFen[ms.id]} orientation={opening.side} interactive={false} compact />
                <span className="branch__trigger">{trig ? `…${trig}` : "other replies"}</span>
              </span>
              <span className="branch__body">
                <span className="branch__name">{ms.name}</span>
                <span className="branch__summary">{ms.summary}</span>
                <span className="branch__lines">
                  {total} line{total > 1 ? "s" : ""}
                </span>
              </span>
              <span className={`branch__badge ${done === total ? "is-done" : ""}`}>
                {done === total ? "✓ done" : `${done} / ${total}`}
              </span>
            </button>
          );
        })}
      </div>

      <button className="btn btn--ghost lesson-page__practice" onClick={() => onPractice()}>
        Skip to practice →
      </button>
    </div>
  );
}

function VariantCard({
  variant,
  fen,
  orientation,
  done,
  onClick,
}: {
  variant: Variant;
  fen: string;
  orientation: Side;
  done: boolean;
  onClick: () => void;
}) {
  return (
    <button className={`variant-card ${done ? "is-done" : ""}`} onClick={onClick}>
      <span className="variant-card__diagram">
        <Board fen={fen} orientation={orientation} interactive={false} compact />
      </span>
      <div className="variant-card__head">
        <span className="variant-card__name">{variant.name}</span>
        <span className="variant-card__tick">{done ? "✓" : ""}</span>
      </div>
      <p className="variant-card__summary">{variant.summary}</p>
      <span className="opening-card__cta">{done ? "Review →" : "Study →"}</span>
    </button>
  );
}

