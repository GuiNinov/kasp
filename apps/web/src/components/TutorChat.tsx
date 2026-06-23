import { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { api, type TutorContext, type TutorMessage } from "../api";

interface Props {
  context: TutorContext;
  /** Suggested moves the tutor drew (parsed from its ARROWS directive). */
  onSuggest?: (moves: [string, string][]) => void;
  /** Override the default quick-question chips. */
  suggestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  "Why is this move played?",
  "What's my plan from here?",
  "What are common mistakes?",
];

/** Remove the machine-readable ARROWS directive from what we display. */
function stripArrows(text: string): string {
  return text.replace(/\s*ARROWS:[^\n]*$/im, "").trimEnd();
}

/** Parse "ARROWS: Nf3 c3" (SAN) into [from, to] pairs, validating each on `fen`. */
function parseArrows(text: string, fen: string): [string, string][] {
  const m = text.match(/ARROWS:\s*([^\n]+)/i);
  if (!m) return [];
  const out: [string, string][] = [];
  for (const token of m[1].trim().split(/[\s,]+/).filter(Boolean)) {
    try {
      const res = new Chess(fen).move(token);
      if (res) out.push([res.from, res.to]);
    } catch {
      /* skip illegal/garbage tokens */
    }
    if (out.length >= 3) break;
  }
  return out;
}

export function TutorChat({ context, onSuggest, suggestions }: Props) {
  const SUGGESTIONS = suggestions ?? DEFAULT_SUGGESTIONS;
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const next: TutorMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);
    setStreaming("");
    let acc = "";
    try {
      await api.tutorChat(next, context, (chunk) => {
        acc += chunk;
        setStreaming(stripArrows(acc));
      });
      setMessages((m) => [...m, { role: "assistant", content: stripArrows(acc) }]);
      if (onSuggest) {
        const moves = parseArrows(acc, context.fen);
        if (moves.length) onSuggest(moves);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
      setStreaming("");
    }
  }

  return (
    <aside className="tutor">
      <div className="tutor__head">
        <span className="tutor__mark">♞</span>
        <div>
          <p className="eyebrow">Tutor</p>
          <p className="tutor__sub">Ask about this position</p>
        </div>
      </div>

      <div className="tutor__messages" ref={scrollRef}>
        {messages.length === 0 && !loading && (
          <div className="tutor__empty">
            <p>Stuck or curious? Ask me about the {context.opening_name} — I can see the board.</p>
            <div className="tutor__suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => send(s)}>
                  <span className="chip__san">{s}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble bubble--${m.role}`}>
            {m.content}
          </div>
        ))}

        {streaming && <div className="bubble bubble--assistant">{streaming}</div>}
        {loading && !streaming && (
          <div className="bubble bubble--assistant bubble--thinking">Thinking…</div>
        )}
        {error && <div className="tutor__error">{error}</div>}
      </div>

      <form
        className="tutor__input"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask the tutor…"
          rows={2}
        />
        <button className="btn" type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </aside>
  );
}
