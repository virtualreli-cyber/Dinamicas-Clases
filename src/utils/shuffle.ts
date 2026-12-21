import type { AtrapaRound, BoomRound, BoomWire, MillonarioQuestion } from '../types';

/** Fisher-Yates unbiased shuffle returning a new array */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Shuffles the 4 wires of a Boom round AND randomizes wire colors so the trap is never predictable */
export function shuffleBoomRounds(rounds: readonly BoomRound[]): BoomRound[] {
  const colors: BoomWire['color'][] = ['red', 'blue', 'emerald', 'amber'];
  return shuffleArray(rounds).map((round) => {
    const shuffledColors = shuffleArray(colors);
    const shuffledWires = shuffleArray(round.wires).map((w, idx) => ({
      ...w,
      color: shuffledColors[idx],
    })) as [BoomWire, BoomWire, BoomWire, BoomWire];
    return { ...round, wires: shuffledWires };
  });
}

/** Shuffles 4 options of a Millonario question and recomputes correctIndex */
export function shuffleMillonarioQuestions(
  questions: readonly MillonarioQuestion[]
): MillonarioQuestion[] {
  const byTier: Array<MillonarioQuestion['tier']> = ['mirra', 'incienso', 'oro'];
  const result: MillonarioQuestion[] = [];

  for (const tier of byTier) {
    const tierQs = shuffleArray(questions.filter((q) => q.tier === tier));
    for (const q of tierQs) {
      const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
      const mixed = shuffleArray(indexed);
      const newCorrectIndex = mixed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
      result.push({
        ...q,
        options: mixed.map((m) => m.text) as [string, string, string, string],
        correctIndex: newCorrectIndex,
      });
    }
  }
  return result;
}

/** Shuffles Atrapa rounds AND shuffles the 4 trapdoors inside each round */
export function shuffleAtrapaRounds(rounds: readonly AtrapaRound[]): AtrapaRound[] {
  return shuffleArray(rounds).map((round) => {
    const indexed = round.options.map((text, idx) => ({
      text,
      isCorrect: idx === round.correctIndex,
    }));
    const mixed = shuffleArray(indexed);
    const newCorrectIndex = mixed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
    return {
      ...round,
      options: mixed.map((m) => m.text) as [string, string, string, string],
      correctIndex: newCorrectIndex,
    };
  });
}
