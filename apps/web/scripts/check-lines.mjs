// Walks every variant line served by the API through chess.js to confirm all
// moves are legal. Requires the server running (KASP_API or localhost:8080).
import { Chess } from "chess.js";

const base = process.env.KASP_API || "http://localhost:8080";
const list = await (await fetch(`${base}/api/openings`)).json();

let errors = 0;
let lines = 0;
for (const s of list) {
  const o = await (await fetch(`${base}/api/openings/${s.id}`)).json();
  const setup = o.setup.map((m) => m.san);
  for (const ms of o.milestones) {
    for (const v of ms.variants) {
      lines++;
      const chess = new Chess();
      const full = [...setup, ...v.moves.map((m) => m.san)];
      for (let i = 0; i < full.length; i++) {
        try {
          if (!chess.move(full[i])) throw new Error("null");
        } catch {
          errors++;
          console.error(`✗ ${o.id}/${ms.id}/${v.id} ply ${i}: illegal "${full[i]}"`);
          break;
        }
      }
    }
  }
}

console.log(`Checked ${lines} lines across ${list.length} openings — ${errors} illegal move(s).`);
process.exit(errors ? 1 : 0);
