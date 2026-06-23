import { useCallback, useState } from "react";

const KEY = "kasp:repertoire:v1";

function load(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/** The set of opening ids the user has starred as their repertoire (localStorage). */
export function useRepertoire() {
  const [ids, setIds] = useState<string[]>(load);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { ids, has, toggle };
}
