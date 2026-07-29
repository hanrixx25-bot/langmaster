/**
 * SM-2 spaced repetition scheduling (the algorithm behind Anki/SuperMemo).
 * Grade is 0-5, where 0 = total blackout, 5 = perfect recall.
 */
export interface SrsState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export function schedule(state: SrsState, grade: number): SrsState & { dueInDays: number } {
  if (grade < 0 || grade > 5) throw new Error("grade must be between 0 and 5");

  let { easeFactor, intervalDays, repetitions } = state;

  if (grade < 3) {
    // Failed recall — reset repetitions, review again soon.
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
  );

  return { easeFactor, intervalDays, repetitions, dueInDays: intervalDays };
}
