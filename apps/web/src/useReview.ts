import { useCallback, useState } from "react";

const KEY = "kasp:review:v1";
const DAY = 86_400_000;

export type Grade = "again" | "good" | "easy";

export interface ReviewMeta {
  openingId: string;
  openingName: string;
  milestoneName: string;
  variantId: string;
  variantName: string;
}

export interface ReviewRecord extends ReviewMeta {
  ease: number;
  /** interval in days */
  interval: number;
  /** next-due timestamp (ms) */
  due: number;
  reps: number;
}

type Store = Record<string, ReviewRecord>;

const keyOf = (openingId: string, variantId: string) => `${openingId}/${variantId}`;

function load(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

/** A tiny SM-2-style scheduler over variant lines, persisted in localStorage. */
export function useReview() {
  const [store, setStore] = useState<Store>(load);

  const schedule = useCallback((meta: ReviewMeta, grade: Grade, now = Date.now()) => {
    setStore((prev) => {
      const k = keyOf(meta.openingId, meta.variantId);
      const cur = prev[k];
      let ease = cur?.ease ?? 2.3;
      const reps = (cur?.reps ?? 0) + 1;
      let interval: number;
      if (grade === "again") {
        interval = 0;
        ease = Math.max(1.3, ease - 0.2);
      } else if (grade === "good") {
        interval = cur && cur.interval > 0 ? Math.round(cur.interval * ease) : 1;
      } else {
        ease = ease + 0.15;
        interval = cur && cur.interval > 0 ? Math.round(cur.interval * ease * 1.3) : 3;
      }
      const next: Store = {
        ...prev,
        [k]: { ...meta, ease, interval, reps, due: now + interval * DAY },
      };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const dueNow = useCallback(
    (now = Date.now()) => Object.values(store).filter((r) => r.due <= now).sort((a, b) => a.due - b.due),
    [store]
  );

  return { store, schedule, dueNow };
}
