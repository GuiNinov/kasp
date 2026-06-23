import type { Opening, OpeningSummary } from "./types";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Request to ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `Request to ${path} failed: ${res.status}`);
  }
  return data as T;
}

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
}

export interface TutorContext {
  opening_name: string;
  eco: string;
  side: string;
  description: string;
  milestone?: string;
  variant?: string;
  fen: string;
  line_so_far: string[];
  current_move?: string;
  current_note?: string;
}

export const api = {
  listOpenings: () => getJson<OpeningSummary[]>("/api/openings"),
  getOpening: (id: string) => getJson<Opening>(`/api/openings/${id}`),
  tutorChat: (messages: TutorMessage[], context: TutorContext) =>
    postJson<{ reply: string }>("/api/tutor", { messages, context }),
};
