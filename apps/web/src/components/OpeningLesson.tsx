import { useState } from "react";
import type { Milestone, Opening, PracticeScope, Variant } from "../types";
import { useProgress } from "../useProgress";
import { moveLabel, triggerSan } from "../openingGraph";
import { LessonWalkthrough } from "./LessonWalkthrough";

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

  const milestone = opening.milestones.find((m) => m.id === msId) ?? null;
  const variant = milestone?.variants.find((v) => v.id === varId) ?? null;

  const allVariants = opening.milestones.flatMap((m) => m.variants);
  const completed = allVariants.filter((v) => isDone(opening.id, v.id)).length;

  // ── Variant walkthrough ─────────────────────────────────
  if (milestone && variant) {
    const idx = milestone.variants.findIndex((v) => v.id === variant.id);
    const next = milestone.variants[idx + 1];
    return (
      <LessonWalkthrough
        opening={opening}
        milestone={milestone}
        variant={variant}
        onBack={() => setVarId(null)}
        onComplete={() => markDone(opening.id, variant.id)}
        onPractice={onPractice}
        onNext={next ? () => setVarId(next.id) : undefined}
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
              done={isDone(opening.id, v.id)}
              onClick={() => setVarId(v.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Overview: branch diagram + milestone index ──────────
  return (
    <div className="lesson-page">
      <button className="link panel__back" onClick={onBack}>
        ← All openings
      </button>
      <p className="eyebrow">{opening.eco} · Learn</p>
      <h2 className="lesson-page__title">{opening.name}</h2>
      <p className="lesson-page__summary">{opening.description}</p>
      <p className="muted lesson-page__count">
        {completed} / {allVariants.length} lines studied across {opening.milestones.length} milestones
      </p>

      <BranchDiagram
        opening={opening}
        onSelect={setMsId}
        doneCount={(ms) => ms.variants.filter((v) => isDone(opening.id, v.id)).length}
      />

      <div className="milestone-grid">
        {opening.milestones.map((ms) => (
          <button key={ms.id} className="milestone-card" onClick={() => setMsId(ms.id)}>
            <div className="milestone-card__head">
              <span className="milestone-card__name">{ms.name}</span>
              {commonTrigger(ms) && <span className="milestone-card__trigger">…{commonTrigger(ms)}</span>}
            </div>
            <p className="milestone-card__summary">{ms.summary}</p>
            <div className="milestone-card__meta">
              <span className="muted">{ms.variants.length} lines</span>
              <span className="opening-card__cta">
                {ms.variants.filter((v) => isDone(opening.id, v.id)).length}/{ms.variants.length} ✓
              </span>
            </div>
          </button>
        ))}
      </div>

      <button className="btn btn--ghost lesson-page__practice" onClick={() => onPractice()}>
        Skip to practice →
      </button>
    </div>
  );
}

function VariantCard({
  variant,
  done,
  onClick,
}: {
  variant: Variant;
  done: boolean;
  onClick: () => void;
}) {
  return (
    <button className={`variant-card ${done ? "is-done" : ""}`} onClick={onClick}>
      <div className="variant-card__head">
        <span className="variant-card__name">{variant.name}</span>
        <span className="variant-card__tick">{done ? "✓" : ""}</span>
      </div>
      <p className="variant-card__summary">{variant.summary}</p>
      <span className="opening-card__cta">{done ? "Review →" : "Study →"}</span>
    </button>
  );
}

function BranchDiagram({
  opening,
  onSelect,
  doneCount,
}: {
  opening: Opening;
  onSelect: (id: string) => void;
  doneCount: (ms: Milestone) => number;
}) {
  return (
    <div className="map">
      <div className="map__trunk">
        <span className="map__start">Start</span>
        {opening.setup.map((m, i) => (
          <span className="move-chip" key={i}>
            {moveLabel(i, m.san)}
          </span>
        ))}
      </div>
      <div className="map__branches">
        {opening.milestones.map((ms) => {
          const trig = commonTrigger(ms);
          const total = ms.variants.length;
          const done = doneCount(ms);
          return (
            <button key={ms.id} className="map__branch" onClick={() => onSelect(ms.id)}>
              <span className="map__trigger">{trig ? `…${trig}` : "⋯"}</span>
              <span className="map__bname">{ms.name}</span>
              <span className="map__bmeta">
                {done === total ? "✓ done" : `${done}/${total} lines`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
