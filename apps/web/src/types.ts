export type Side = "white" | "black";

export interface Move {
  san: string;
  note: string;
}

export interface Variant {
  id: string;
  name: string;
  summary: string;
  /** Continuation after the opening's `setup`; starts with the opponent's move. */
  moves: Move[];
}

export interface Milestone {
  id: string;
  name: string;
  summary: string;
  variants: Variant[];
}

export interface Opening {
  id: string;
  name: string;
  eco: string;
  side: Side;
  description: string;
  /** Shared trunk moves; ends on the student's move. */
  setup: Move[];
  milestones: Milestone[];
}

export interface OpeningSummary {
  id: string;
  name: string;
  eco: string;
  side: Side;
  description: string;
  milestone_count: number;
  variant_count: number;
}

/** A node in the merged practice graph (built client-side from the variants). */
export interface OpeningNode {
  san?: string;
  note: string;
  children: OpeningNode[];
}

/** A subset of lines to drill in Practice, with a label for the header. */
export interface PracticeScope {
  variants: Variant[];
  label: string;
}
