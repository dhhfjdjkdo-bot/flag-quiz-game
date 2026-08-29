import { QuizQuestion } from "../types";
import { FLAGS_QUESTIONS } from "./questions/flagsQuestions";
import { CAPITALS_QUESTIONS } from "./questions/capitalsQuestions";
import { EMPIRES_QUESTIONS } from "./questions/empiresQuestions";
import { SURFACE_QUESTIONS } from "./questions/surfaceQuestions";
import { RIVERS_MOUNTAINS_QUESTIONS } from "./questions/riversMountainsQuestions";
import { CULTURE_QUESTIONS } from "./questions/cultureQuestions";

export const STATIC_QUESTIONS: QuizQuestion[] = [
  ...FLAGS_QUESTIONS,
  ...CAPITALS_QUESTIONS,
  ...EMPIRES_QUESTIONS,
  ...SURFACE_QUESTIONS,
  ...RIVERS_MOUNTAINS_QUESTIONS,
  ...CULTURE_QUESTIONS,
];
