import { useCallback, useState } from "react";

const KEY = "kasp:progress:v1";

function load(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

const keyFor = (openingId: string, variantId: string) => `${openingId}/${variantId}`;

/** Tracks which variant lines the student has completed, in localStorage. */
export function useProgress() {
  const [done, setDone] = useState<Record<string, true>>(load);

  const isDone = useCallback(
    (openingId: string, variantId: string) => Boolean(done[keyFor(openingId, variantId)]),
    [done]
  );

  const markDone = useCallback((openingId: string, variantId: string) => {
    setDone((prev) => {
      const k = keyFor(openingId, variantId);
      if (prev[k]) return prev;
      const next = { ...prev, [k]: true as const };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { isDone, markDone };
}
