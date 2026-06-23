interface Props {
  onBack: () => void;
}

const FILES = "abcdefgh";

/** A small, label-led coordinate board (no pieces) highlighting e4. */
function CoordBoard() {
  const rows = [];
  for (let rank = 8; rank >= 1; rank--) {
    const cells = [];
    cells.push(
      <span className="coord__rank" key={`r${rank}`}>
        {rank}
      </span>
    );
    for (let f = 0; f < 8; f++) {
      const sq = `${FILES[f]}${rank}`;
      const dark = (f + rank) % 2 === 0;
      const highlight = sq === "e4";
      cells.push(
        <span
          key={sq}
          className={`coord__cell ${dark ? "coord__cell--dark" : "coord__cell--light"} ${
            highlight ? "coord__cell--hi" : ""
          }`}
        >
          {highlight ? "e4" : ""}
        </span>
      );
    }
    rows.push(
      <div className="coord__row" key={rank}>
        {cells}
      </div>
    );
  }
  rows.push(
    <div className="coord__row coord__files" key="files">
      <span className="coord__rank" />
      {FILES.split("").map((file) => (
        <span className="coord__file" key={file}>
          {file}
        </span>
      ))}
    </div>
  );
  return <div className="coord">{rows}</div>;
}

function Tok({ children }: { children: string }) {
  return <code className="tok">{children}</code>;
}

export function NotationGuide({ onBack }: Props) {
  return (
    <div className="guide lesson-page">
      <button className="link panel__back" onClick={onBack}>
        ← Back
      </button>
      <p className="eyebrow">Reference</p>
      <h2 className="lesson-page__title">How to read chess moves</h2>
      <p className="lesson-page__summary">
        Every move in Kasp is written in <strong>Standard Algebraic Notation</strong> (SAN). Once
        you can read it, the lessons and the score sheet become second nature.
      </p>

      <div className="guide__split">
        <div>
          <h3 className="guide__h">The board is a grid</h3>
          <p className="guide__p">
            Columns are <strong>files</strong>, lettered <Tok>a</Tok>–<Tok>h</Tok>. Rows are{" "}
            <strong>ranks</strong>, numbered <Tok>1</Tok>–<Tok>8</Tok> (rank 1 is White's home row).
            A square is its file then its rank — so the highlighted square is <Tok>e4</Tok>.
          </p>
        </div>
        <CoordBoard />
      </div>

      <h3 className="guide__h">Pieces get a capital letter</h3>
      <table className="guide__table">
        <tbody>
          <tr><td><Tok>K</Tok></td><td>King</td></tr>
          <tr><td><Tok>Q</Tok></td><td>Queen</td></tr>
          <tr><td><Tok>R</Tok></td><td>Rook</td></tr>
          <tr><td><Tok>B</Tok></td><td>Bishop</td></tr>
          <tr><td><Tok>N</Tok></td><td>Knight — N, because K is the king</td></tr>
          <tr><td><span className="muted">(none)</span></td><td>Pawn — pawn moves have no letter</td></tr>
        </tbody>
      </table>

      <h3 className="guide__h">A move is piece + destination</h3>
      <p className="guide__p">
        <Tok>Nf3</Tok> means “knight to f3.” <Tok>e4</Tok> means “a pawn moves to e4” (no letter, so
        it's a pawn). <Tok>x</Tok> marks a capture: <Tok>Nxe4</Tok> is “knight captures on e4.”
        Because pawns have no letter, a pawn capture names the file it came from —{" "}
        <Tok>exd5</Tok> is “the e-file pawn captures on d5.”
      </p>

      <h3 className="guide__h">Special symbols</h3>
      <table className="guide__table">
        <tbody>
          <tr><td><Tok>x</Tok></td><td>captures — <span className="muted">Bxc6, exd5</span></td></tr>
          <tr><td><Tok>+</Tok></td><td>check — <span className="muted">Bb4+</span></td></tr>
          <tr><td><Tok>#</Tok></td><td>checkmate — <span className="muted">Qh7#</span></td></tr>
          <tr><td><Tok>O-O</Tok></td><td>castle kingside (short)</td></tr>
          <tr><td><Tok>O-O-O</Tok></td><td>castle queenside (long)</td></tr>
          <tr><td><Tok>=</Tok></td><td>pawn promotion — <span className="muted">e8=Q</span></td></tr>
          <tr><td><Tok>Nfd7</Tok></td><td>disambiguation — when two like pieces can reach a square, add the starting file (here the f-knight goes to d7)</td></tr>
        </tbody>
      </table>

      <h3 className="guide__h">Read these</h3>
      <ul className="guide__examples">
        <li><Tok>Nf3</Tok> <span>knight to f3</span></li>
        <li><Tok>e4</Tok> <span>e-pawn to e4</span></li>
        <li><Tok>exd5</Tok> <span>e-pawn captures on d5</span></li>
        <li><Tok>Nxe4</Tok> <span>knight captures on e4</span></li>
        <li><Tok>Bb5+</Tok> <span>bishop to b5, with check</span></li>
        <li><Tok>O-O</Tok> <span>castle kingside</span></li>
      </ul>

      <p className="guide__tip">
        Tip: in any opening's <strong>Learn</strong> view, ask the Tutor to explain a move — it can
        see the exact position on the board.
      </p>
    </div>
  );
}
