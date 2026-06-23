import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { Milestone, Opening, PracticeScope, Variant } from "../types";
import { api, type TutorContext } from "../api";
import { useReview, type Grade } from "../useReview";
import { Board } from "./Board";
import { fullLine, moveLabel, sideAtPly } from "../openingGraph";

interface Props {
  opening: Opening;
  milestone: Milestone;
  variant: Variant;
  onBack: () => void;
  onComplete: () => void;
  onPractice: (scope?: PracticeScope) => void;
  onExplore: () => void;
  onNext?: () => void;
  nextName?: string;
}

interface Frame {
  fen: string;
  from?: string;
  to?: string;
  eyebrow: string;
  heading: string;
  note: string;
  lineSoFar: string[];
  san?: string;
}

/**
 * Reads a variation like a chapter: a sticky, animated board on one side and a
 * scrolling column of move-by-move passages on the other. The passage at the
 * centre of the viewport is "active" and drives the board.
 */
export function LessonReader({ opening, milestone, variant, onBack, onComplete, onPractice, onExplore, onNext, nextName }: Props) {
  const frames = useMemo<Frame[]>(() => {
    const line = fullLine(opening, variant);
    const chess = new Chess();
    const out: Frame[] = [
      {
        fen: chess.fen(),
        eyebrow: "The idea",
        heading: variant.name,
        note: variant.summary,
        lineSoFar: [],
      },
    ];
    line.forEach((m, i) => {
      const res = chess.move(m.san);
      const side = sideAtPly(i);
      out.push({
        fen: chess.fen(),
        from: res.from,
        to: res.to,
        eyebrow: `Move ${Math.floor(i / 2) + 1} · ${side === "white" ? "White" : "Black"}`,
        heading: moveLabel(i, m.san),
        note: m.note,
        lineSoFar: line.slice(0, i + 1).map((x) => x.san),
        san: m.san,
      });
    });
    return out;
  }, [opening, variant]);

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [deeper, setDeeper] = useState<Record<number, string>>({});
  const [deeperLoading, setDeeperLoading] = useState<number | null>(null);
  const [scheduled, setScheduled] = useState(false);
  const passageRefs = useRef<(HTMLElement | null)[]>([]);
  const { schedule } = useReview();

  function review(grade: Grade) {
    schedule(
      {
        openingId: opening.id,
        openingName: opening.name,
        milestoneName: milestone.name,
        variantId: variant.id,
        variantName: variant.name,
      },
      grade
    );
    setScheduled(true);
  }

  // Reset when the variation changes.
  useEffect(() => {
    setActive(0);
    setPlaying(false);
    setDeeper({});
    setScheduled(false);
    passageRefs.current[0]?.scrollIntoView({ block: "center" });
  }, [variant]);

  // The passage crossing the viewport centre is the active move.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) {
          const idx = Number((hit.target as HTMLElement).dataset.idx);
          setActive(idx);
        }
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 }
    );
    passageRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [frames.length]);

  // Reveal passages as they enter.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
      { threshold: 0.15 }
    );
    passageRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [frames.length]);

  // Mark the line studied once the reader reaches the final move.
  useEffect(() => {
    if (active === frames.length - 1) onComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, frames.length]);

  // Autoplay: gently scroll from passage to passage.
  useEffect(() => {
    if (!playing) return;
    if (active >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => {
      passageRefs.current[active + 1]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 2400);
    return () => clearTimeout(id);
  }, [playing, active, frames.length]);

  // Arrow keys / space turn the "page" — snap to the next or previous passage.
  useEffect(() => {
    const turn = (delta: number) => {
      const idx = Math.max(0, Math.min(frames.length - 1, active + delta));
      passageRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        setPlaying(false);
        turn(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setPlaying(false);
        turn(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, frames.length]);

  async function goDeeper(i: number) {
    if (deeperLoading !== null) return;
    const f = frames[i];
    setDeeperLoading(i);
    setDeeper((d) => ({ ...d, [i]: "" }));
    const context: TutorContext = {
      opening_name: opening.name,
      eco: opening.eco,
      side: opening.side,
      description: opening.description,
      milestone: milestone.name,
      variant: variant.name,
      fen: f.fen,
      line_so_far: f.lineSoFar,
      current_move: f.san ? f.heading : undefined,
      current_note: f.note,
    };
    const prompt = f.san
      ? `Explain the move ${f.heading} in more depth for a learner — the idea, the plans it supports, and what to watch for. 2-3 short paragraphs.`
      : `Explain the core ideas and typical plans of this variation for a learner, in 2-3 short paragraphs.`;
    try {
      let acc = "";
      await api.tutorChat([{ role: "user", content: prompt }], context, (chunk) => {
        acc += chunk;
        setDeeper((d) => ({ ...d, [i]: acc }));
      });
    } catch (e) {
      setDeeper((d) => ({ ...d, [i]: `(Couldn't load — ${e instanceof Error ? e.message : String(e)})` }));
    } finally {
      setDeeperLoading(null);
    }
  }

  const frame = frames[active];
  const lastMove: [string, string] | undefined =
    frame.from && frame.to ? [frame.from, frame.to] : undefined;
  const progress = Math.round((active / (frames.length - 1)) * 100);

  return (
    <div className="reader">
      <div className="reader__rail">
        <button className="link panel__back" onClick={onBack}>
          ← {milestone.name}
        </button>
        <div className="reader__board">
          <Board fen={frame.fen} orientation={opening.side} interactive={false} arrow={lastMove} />
          <div className="reader__caption">
            <span className="reader__caption-move">{frame.heading}</span>
            <button className="hint-btn" onClick={() => setPlaying((p) => !p)} disabled={active >= frames.length - 1}>
              {playing ? "❚❚ Pause" : "▶ Read"}
            </button>
          </div>
          <div className="reader__progress">
            <div className="reader__progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="reader__hint muted">
            Use <kbd>↑</kbd> <kbd>↓</kbd> to turn the page · {active} / {frames.length - 1}
          </p>
        </div>
      </div>

      <article className="reader__prose">
        <header className="reader__chapter">
          <p className="eyebrow">{opening.eco} · {milestone.name}</p>
          <h1>{variant.name}</h1>
          <p className="reader__lede">{milestone.summary}</p>
          <span className={`pill pill--${opening.side}`}>You play {opening.side}</span>
        </header>

        {frames.map((f, i) => (
          <section
            key={i}
            data-idx={i}
            ref={(el) => {
              passageRefs.current[i] = el;
            }}
            className={`passage ${i === active ? "is-active" : ""}`}
          >
            <p className="passage__eyebrow">{f.eyebrow}</p>
            <h2 className="passage__move">{f.heading}</h2>
            <p className="passage__note">{f.note}</p>

            {deeper[i] !== undefined ? (
              <div className="passage__deeper">{deeper[i] || "Thinking…"}</div>
            ) : (
              <button className="passage__deeper-btn" onClick={() => goDeeper(i)} disabled={deeperLoading !== null}>
                Go deeper ↓
              </button>
            )}
          </section>
        ))}

        <footer className="reader__end">
          <p>You've read the {variant.name}. Where to next?</p>
          <div className="reader__end-actions">
            <button className="btn" onClick={onExplore}>
              Keep exploring with the tutor →
            </button>
            {onNext && (
              <button className="btn btn--ghost" onClick={onNext}>
                Next variation: {nextName} →
              </button>
            )}
            <button
              className="btn btn--ghost"
              onClick={() => onPractice({ variants: [variant], label: variant.name })}
            >
              Practice this line →
            </button>
            <button className="link" onClick={() => passageRefs.current[0]?.scrollIntoView({ behavior: "smooth", block: "center" })}>
              Read from the top
            </button>
          </div>

          <div className="reader__review">
            {scheduled ? (
              <p className="muted">✓ Added to spaced review — we'll resurface this line when it's due.</p>
            ) : (
              <>
                <span className="reader__review-label">Add to spaced review</span>
                <div className="reader__review-grades">
                  <button className="hint-btn" onClick={() => review("again")}>
                    Shaky
                  </button>
                  <button className="hint-btn" onClick={() => review("good")}>
                    Good
                  </button>
                  <button className="hint-btn" onClick={() => review("easy")}>
                    Easy
                  </button>
                </div>
              </>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
