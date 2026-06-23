import type { Opening, OpeningSummary } from "./types";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Request to ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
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
  /** A wrong move the student just tried, for "why is that bad?" answers. */
  last_mistake?: string;
  /** Let the tutor append an ARROWS directive to suggest moves on the board. */
  allow_arrows?: boolean;
  /** Stockfish eval (White's perspective), e.g. "+0.4". */
  engine_eval?: string;
  /** Stockfish's best move in SAN. */
  engine_best?: string;
}

/** POST to the tutor and stream the reply text, calling onToken per chunk. */
async function tutorChat(
  messages: TutorMessage[],
  context: TutorContext,
  onToken: (chunk: string) => void
): Promise<void> {
  const res = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, context }),
  });
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? `Tutor request failed: ${res.status}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    if (chunk) onToken(chunk);
  }
}

export const api = {
  listOpenings: () => getJson<OpeningSummary[]>("/api/openings"),
  getOpening: (id: string) => getJson<Opening>(`/api/openings/${id}`),
  tutorChat,
};
