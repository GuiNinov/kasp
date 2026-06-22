import type { Opening, OpeningSummary } from "./types";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Request to ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  listOpenings: () => getJson<OpeningSummary[]>("/api/openings"),
  getOpening: (id: string) => getJson<Opening>(`/api/openings/${id}`),
};
