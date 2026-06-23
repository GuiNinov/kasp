export type Difficulty = "beginner" | "intermediate" | "advanced";

/** Difficulty per opening — presentation metadata for the catalogue. */
export const DIFFICULTY: Record<string, Difficulty> = {
  "london-system": "beginner",
  "italian-game": "beginner",
  "caro-kann": "beginner",
  "queens-gambit": "intermediate",
  "french-defense": "intermediate",
  "scotch-game": "intermediate",
  "english-opening": "intermediate",
  "ruy-lopez": "advanced",
  "sicilian-najdorf": "advanced",
  "kings-indian": "advanced",
};

export function difficultyOf(id: string): Difficulty {
  return DIFFICULTY[id] ?? "intermediate";
}
