import { QuizQuestion } from "../types";

/**
 * Randomizes the position of options (A, B, C, D) for a question
 * and re-calculates the correct answer index so that the right answer
 * is randomly distributed across choices (A, B, C, D) and not stuck on index 0.
 */
export function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  if (!question || !Array.isArray(question.options) || question.options.length <= 1) {
    return question;
  }

  const originalCorrectIdx = question.correctAnswerIndex ?? 0;
  const originalCorrectText = question.options[originalCorrectIdx] ?? question.options[0];

  // Pair each option with its correctness flag
  const paired = question.options.map((opt, idx) => ({
    text: opt,
    isCorrect: idx === originalCorrectIdx,
  }));

  // Fisher-Yates shuffle
  for (let i = paired.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = paired[i];
    paired[i] = paired[j];
    paired[j] = temp;
  }

  // Find the new index of the correct answer
  let newCorrectIdx = paired.findIndex((p) => p.isCorrect);
  if (newCorrectIdx === -1) {
    newCorrectIdx = paired.findIndex((p) => p.text === originalCorrectText);
    if (newCorrectIdx === -1) newCorrectIdx = 0;
  }

  return {
    ...question,
    options: paired.map((p) => p.text),
    correctAnswerIndex: newCorrectIdx,
  };
}

/**
 * Shuffles an array randomly using Fisher-Yates
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}
