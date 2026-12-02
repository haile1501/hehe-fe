import { Contest, Team } from "@/types/contest";

export interface ContestStep {
  isStarted: boolean;
  round: number;
  questionIndex: number;
  state: string;
  label: string;
  shortLabel: string;
}

export function buildStepSequence(contest: Contest): ContestStep[] {
  const steps: ContestStep[] = [
    {
      isStarted: false,
      round: 1,
      questionIndex: -1,
      state: "waiting",
      label: "Phòng chờ",
      shortLabel: "Chờ",
    },
  ];

  const r1Len = contest.round1?.questions?.length || 0;
  for (let i = 0; i < r1Len; i++) {
    steps.push({
      isStarted: true,
      round: 1,
      questionIndex: i,
      state: "question",
      label: `Vòng 1 • Câu ${i + 1}`,
      shortLabel: `C${i + 1}`,
    });
    steps.push({
      isStarted: true,
      round: 1,
      questionIndex: i,
      state: "show-answer",
      label: `Vòng 1 • Đáp án Câu ${i + 1}`,
      shortLabel: `ĐA ${i + 1}`,
    });
    steps.push({
      isStarted: true,
      round: 1,
      questionIndex: i,
      state: "score-board",
      label: `Vòng 1 • BXH sau Câu ${i + 1}`,
      shortLabel: `BXH`,
    });
  }

  const r2Len = contest.round2?.questions?.length || 0;
  if (r2Len > 0) {
    steps.push({
      isStarted: true,
      round: 2,
      questionIndex: -1,
      state: "assign-question",
      label: "Vòng 2 • Phân bổ câu hỏi",
      shortLabel: "Phân bổ",
    });
    steps.push({
      isStarted: true,
      round: 2,
      questionIndex: -1,
      state: "question",
      label: "Vòng 2 • Chọn ngôi sao & Chấm điểm",
      shortLabel: "Thi V2",
    });
    steps.push({
      isStarted: true,
      round: 2,
      questionIndex: -1,
      state: "score-board",
      label: "Vòng 2 • BXH & Chọn Top 2",
      shortLabel: "BXH V2",
    });
  }

  const r3Len = contest.round3?.questions?.length || 0;
  for (let j = 0; j < r3Len; j++) {
    steps.push({
      isStarted: true,
      round: 3,
      questionIndex: j,
      state: "question",
      label: `Vòng 3 • Câu ${j + 1}`,
      shortLabel: `C${j + 1}`,
    });
    steps.push({
      isStarted: true,
      round: 3,
      questionIndex: j,
      state: "show-answer",
      label: `Vòng 3 • Đáp án Câu ${j + 1}`,
      shortLabel: `ĐA`,
    });
    steps.push({
      isStarted: true,
      round: 3,
      questionIndex: j,
      state: "grading",
      label: `Vòng 3 • Nhập điểm Câu ${j + 1}`,
      shortLabel: `Điểm`,
    });
    steps.push({
      isStarted: true,
      round: 3,
      questionIndex: j,
      state: "score-board",
      label: `Vòng 3 • BXH Đối kháng (Câu ${j + 1})`,
      shortLabel: `BXH`,
    });
  }

  steps.push({
    isStarted: true,
    round: 4,
    questionIndex: -1,
    state: "final-result",
    label: "Tổng kết chương trình",
    shortLabel: "Tổng kết",
  });

  return steps;
}

export function findCurrentStepIndex(
  steps: ContestStep[],
  contest: Contest,
): number {
  if (!contest.isStarted || contest.currentState === "waiting") {
    return 0;
  }
  if (contest.currentState === "final-result" || contest.currentRound === 4) {
    return steps.length - 1;
  }

  const currentQ =
    contest.currentRound === 1
      ? contest.round1.currentQuestion
      : contest.currentRound === 3
        ? contest.round3.currentQuestion
        : -1;

  const idx = steps.findIndex(
    (s) =>
      s.isStarted &&
      s.round === contest.currentRound &&
      s.state === contest.currentState &&
      (s.round === 2 || s.questionIndex === currentQ),
  );
  return idx !== -1 ? idx : 0;
}

export function getNextButtonMeta(contest: Contest): {
  label: string;
  color: string;
  disabled: boolean;
} {
  const steps = buildStepSequence(contest);
  const idx = findCurrentStepIndex(steps, contest);
  const nextStep = steps[idx + 1];

  if (!nextStep) {
    return { label: "CUỘC THI ĐÃ KẾT THÚC", color: "#546e7a", disabled: true };
  }

  if (!contest.isStarted) {
    return { label: "BẮT ĐẦU CUỘC THI", color: "#2f846f", disabled: false };
  }

  if (nextStep.state === "final-result") {
    return {
      label: "CHIẾU BXH TỔNG KẾT",
      color: "#d97706",
      disabled: false,
    };
  }

  if (nextStep.round !== contest.currentRound) {
    return {
      label: `CHUYỂN SANG VÒNG ${nextStep.round}`,
      color: "#7b1fa2",
      disabled: false,
    };
  }

  switch (nextStep.state) {
    case "show-answer":
      return {
        label: "CHIẾU ĐÁP ÁN",
        color: "#0288d1",
        disabled: false,
      };
    case "grading":
      return {
        label: "NHẬP ĐIỂM (2 ĐỘI)",
        color: "#ed6c02",
        disabled: false,
      };
    case "score-board":
      return {
        label:
          nextStep.round === 3
            ? "CHIẾU BXH VÒNG 3 (2 ĐỘI)"
            : "CHIẾU BẢNG XẾP HẠNG",
        color: "#2f846f",
        disabled: false,
      };
    case "question":
      return {
        label:
          nextStep.round === 2
            ? "MỞ BẢNG NGÔI SAO VÒNG 2"
            : `SANG CÂU ${nextStep.questionIndex + 1}`,
        color: "#2f846f",
        disabled: false,
      };
    default:
      return { label: "BƯỚC TIẾP THEO", color: "#2f846f", disabled: false };
  }
}

export function getRound3Finalists(contest: Contest): Team[] {
  const teams = contest.teams || [];
  const marked = teams.filter((t) => t.isRound3Finalist);
  if (marked.length > 0) return marked;

  return [...teams]
    .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0))
    .slice(0, Math.min(2, teams.length));
}

export function getContrastColor(hexcolor?: string): "#111827" | "#FFFFFF" {
  if (!hexcolor) return "#111827";
  const hex = hexcolor.replace("#", "");
  if (hex.length !== 6) return "#111827";
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 138 ? "#111827" : "#FFFFFF";
}

export function getContestStatusBadge(contest: Contest): {
  label: string;
  color: "default" | "primary" | "secondary" | "success" | "warning";
} {
  if (!contest.isStarted || contest.currentState === "waiting") {
    return { label: "Chờ bắt đầu", color: "default" };
  }
  if (contest.currentState === "final-result" || contest.currentRound === 4) {
    return { label: "Đã kết thúc", color: "success" };
  }
  return {
    label: `Đang ở Vòng ${contest.currentRound}`,
    color: contest.currentRound === 3 ? "warning" : "primary",
  };
}
