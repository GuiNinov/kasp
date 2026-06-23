// Lazy Stockfish (single-threaded WASM) wrapper. The worker is created on first
// use, so the ~7 MB engine only loads when the user opens analysis.

const ENGINE_URL = "/engine/stockfish-18-lite-single.js";

let worker: Worker | null = null;
let initPromise: Promise<void> | null = null;

function ensureWorker(): Worker {
  if (!worker) worker = new Worker(ENGINE_URL);
  return worker;
}

function init(): Promise<void> {
  if (initPromise) return initPromise;
  const w = ensureWorker();
  initPromise = new Promise((resolve) => {
    const onMsg = (e: MessageEvent) => {
      const line = String(e.data);
      if (line.includes("uciok")) w.postMessage("isready");
      if (line.includes("readyok")) {
        w.removeEventListener("message", onMsg);
        resolve();
      }
    };
    w.addEventListener("message", onMsg);
    w.postMessage("uci");
  });
  return initPromise;
}

export interface EvalUpdate {
  depth: number;
  /** Centipawns from the side-to-move's perspective (null if mate). */
  scoreCp: number | null;
  /** Moves-to-mate from side-to-move (null if not forced mate). */
  mate: number | null;
  /** Best move in UCI long notation, e.g. "e2e4". */
  bestMove: string | null;
  pv: string[];
  done: boolean;
}

/** Analyse a position to `depth`, streaming progress to `onUpdate`. */
export async function evaluate(
  fen: string,
  opts: { depth?: number; onUpdate: (u: EvalUpdate) => void }
): Promise<void> {
  await init();
  const w = ensureWorker();
  const depth = opts.depth ?? 12;
  return new Promise((resolve) => {
    let scoreCp: number | null = null;
    let mate: number | null = null;
    let pv: string[] = [];
    let d = 0;
    const onMsg = (e: MessageEvent) => {
      const line = String(e.data);
      if (line.startsWith("info") && line.includes(" pv ")) {
        const sm = line.match(/score (cp|mate) (-?\d+)/);
        if (sm) {
          if (sm[1] === "cp") {
            scoreCp = Number(sm[2]);
            mate = null;
          } else {
            mate = Number(sm[2]);
            scoreCp = null;
          }
        }
        const dm = line.match(/ depth (\d+)/);
        if (dm) d = Number(dm[1]);
        pv = line.slice(line.indexOf(" pv ") + 4).trim().split(/\s+/);
        opts.onUpdate({ depth: d, scoreCp, mate, bestMove: pv[0] ?? null, pv, done: false });
      } else if (line.startsWith("bestmove")) {
        const best = line.split(/\s+/)[1] ?? null;
        w.removeEventListener("message", onMsg);
        opts.onUpdate({ depth: d, scoreCp, mate, bestMove: best, pv, done: true });
        resolve();
      }
    };
    w.addEventListener("message", onMsg);
    w.postMessage("stop");
    w.postMessage("ucinewgame");
    w.postMessage("position fen " + fen);
    w.postMessage("go depth " + depth);
  });
}

export function stopEngine(): void {
  worker?.postMessage("stop");
}

/** Split a UCI move ("e2e4", "e7e8q") into [from, to] squares. */
export function uciToSquares(uci: string | null): [string, string] | undefined {
  if (!uci || uci.length < 4) return undefined;
  return [uci.slice(0, 2), uci.slice(2, 4)];
}
