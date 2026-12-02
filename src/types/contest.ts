import { QuestionType } from "./question";

export type TimerStatus = "idle" | "running" | "paused" | "ended";
export type StageOverlayMode = "none" | "standby" | "blackout";
export type Round3ScoreMode = "separate" | "cumulative";

export type SoundCue =
  | "question-reveal"
  | "answer-reveal"
  | "time-up"
  | "scoreboard"
  | "star-open"
  | "victory"
  | "correct"
  | "wrong"
  | "drumroll"
  | "applause"
  | "tick"
  | "tick-urgent";

export type TimerState = {
  status: TimerStatus;
  duration: number;
  remainingMs: number;
  endsAt: number | null;
};

export type ContestSettings = {
  autoStartTimer: boolean;
  autoRevealOnTimeout: boolean;
  round3ScoreMode: Round3ScoreMode;
  stageOverlay: StageOverlayMode;
  reviewMode: boolean;
};

export type RoundProgress = {
  questions: QuestionType[];
  currentQuestion: number;
  activeStarIndex?: number | null;
  completedStars?: number[];
  showAnswerOnStage?: boolean;
};

export type Team = {
  name: string;
  password: string;
  totalScore: number;
  round1Score?: number;
  round2Score?: number;
  round3Score?: number;
  bonusScore?: number;
  round1Scores?: Record<string, number>;
  round3Scores?: Record<string, number>;
  hasStructuredScores?: boolean;
  color: string;
  assignedRound2Question?: number | null;
  isRound3Finalist?: boolean;
};

export type RoomPresence = {
  admins: number;
  stages: number;
  teams: string[];
};

export type Contest = {
  _id: string;
  name: string;
  code?: string;
  imgSrc?: string;
  round1: RoundProgress;
  round2: RoundProgress;
  round3: RoundProgress;
  teams: Team[];
  currentRound: number;
  currentState: string;
  isStarted: boolean;
  timer?: TimerState;
  settings?: ContestSettings;
  serverNow?: number;
  createdDate?: string;
  updatedDate?: string;
};

export type ContestState = {
  allContest: Contest[];
  loading: boolean;
  contestDetail: Contest | null;
  clockOffset: number;
  presence: RoomPresence;
};
