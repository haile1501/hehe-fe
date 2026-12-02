export type TeamAnswerType = {
  teamName: string;
  answerLabel: string;
  isCorrect?: boolean;
  submittedAt?: number;
  elapsedMs?: number;
  pointsAwarded?: number;
};

export type QuestionType = {
  question: string;
  choices: ChoiceType[];
  correctAnswer?: Choice;
  time?: number;
  startedDate?: number;
  teamAnswers: TeamAnswerType[];
  image?: string;
  explanation?: string;
};

type Choice = string;

export type ChoiceType = {
  label: Choice;
  text: string;
};
