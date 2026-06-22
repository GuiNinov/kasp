export type Side = "white" | "black";

export interface OpeningMove {
  san: string;
  side: Side;
  note: string;
}

export interface OpeningSummary {
  id: string;
  name: string;
  eco: string;
  side: Side;
  description: string;
  move_count: number;
}

export interface Opening {
  id: string;
  name: string;
  eco: string;
  side: Side;
  description: string;
  moves: OpeningMove[];
}
