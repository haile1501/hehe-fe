import { Contest } from "@/types/contest";
import { useSyncedTimer } from "@/hooks/use-synced-timer";
import { Box, Chip, Grid, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { ReactNode, useEffect, useState } from "react";

type Round1QuestionProps = {
  contest: Contest;
  clockOffset: number;
  mode: "stage" | "contestant";
  teamName?: string | null;
  isPreview?: boolean;
  onSubmit?: (answerLabel: string) => void;
  onTimerTick?: (secondsLeft: number) => void;
};

export const Round1Question = ({
  contest,
  clockOffset,
  mode,
  teamName,
  isPreview = false,
  onSubmit,
  onTimerTick,
}: Round1QuestionProps) => {
  const round1 = contest.round1;
  const qIdx = round1.currentQuestion;
  const currentQuestion = round1.questions[qIdx];

  const isStage = mode === "stage";
  const isReviewMode = Boolean(contest.settings?.reviewMode);
  const showResult = contest.currentState === "show-answer" || isReviewMode;

  const timer = useSyncedTimer({
    timer: contest.timer,
    clockOffset,
    onSecondTick: isPreview ? undefined : onTimerTick,
  });

  const existedAnswer = currentQuestion?.teamAnswers?.find(
    (t) => t.teamName === teamName,
  );

  const [optimisticSelected, setOptimisticSelected] = useState<string | null>(
    existedAnswer?.answerLabel || null,
  );

  // Reset local selection whenever question index changes or answers are reset!
  useEffect(() => {
    setOptimisticSelected(existedAnswer?.answerLabel || null);
  }, [qIdx, existedAnswer?.answerLabel, currentQuestion?.teamAnswers?.length]);

  if (!currentQuestion) return null;

  const selected = existedAnswer?.answerLabel || optimisticSelected;
  const isAnswered = Boolean(selected);
  const canSubmit =
    !isStage &&
    !isPreview &&
    !showResult &&
    !isAnswered &&
    timer.isRunning &&
    timer.remainingMs > 0;

  const handleSelect = (label: string) => {
    if (!canSubmit) return;
    setOptimisticSelected(label);
    onSubmit?.(label);
  };

  const answeredCount = currentQuestion.teamAnswers?.length || 0;
  const totalTeams = contest.teams?.length || 0;

  const rankedCorrect = [...(currentQuestion.teamAnswers || [])]
    .filter((a) => a.isCorrect)
    .sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0));

  return (
    <Stack
      alignItems="center"
      justifyContent="space-between"
      height="100%"
      width="100%"
      px={5}
      py={3.5}
      spacing={3}
      boxSizing="border-box"
      position="relative"
      sx={{ overflow: "hidden" }}
    >
      {/* Top Broadcast Status Bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        width="100%"
        maxWidth={1360}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            label={`VÒNG 1 • CÂU ${qIdx + 1} / ${round1.questions.length}`}
            sx={{
              bgcolor: "#2f846f",
              color: "#fff",
              fontWeight: 800,
              fontSize: "1rem",
              height: 38,
              px: 1,
              border: "2px solid rgba(255,255,255,0.5)",
            }}
          />
          {isReviewMode && (
            <Chip
              icon={<VisibilityIcon sx={{ color: "#fff !important" }} />}
              label="CHẾ ĐỘ XEM LẠI"
              sx={{
                bgcolor: "#d97706",
                color: "#fff",
                fontWeight: 800,
                fontSize: "0.95rem",
                height: 38,
              }}
            />
          )}
          {!isStage && teamName && (
            <Chip
              label={`Đội: ${teamName}`}
              sx={{
                bgcolor: "rgba(0,0,0,0.65)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.95rem",
                height: 38,
              }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={2} alignItems="center">
          {isStage && totalTeams > 0 && (
            <Chip
              label={
                showResult
                  ? `${rankedCorrect.length}/${totalTeams} đội trả lời đúng`
                  : `${answeredCount}/${totalTeams} đội đã chốt đáp án`
              }
              sx={{
                bgcolor: "rgba(15, 23, 42, 0.8)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "1rem",
                height: 40,
                px: 1.5,
                border: "1px solid rgba(255,255,255,0.25)",
              }}
            />
          )}
          <TimerDisplay
            time={showResult ? 0 : timer.remainingSeconds}
            status={showResult ? "ended" : timer.status}
          />
        </Stack>
      </Stack>

      {/* Question Panel */}
      <Box width="100%" maxWidth={1360} flexShrink={0}>
        <GreenPanel>
          <Stack
            direction={currentQuestion.image ? "row" : "column"}
            spacing={3}
            alignItems="center"
            justifyContent="center"
            width="100%"
          >
            <Typography
              variant="h4"
              fontWeight={700}
              color="#111827"
              sx={{
                whiteSpace: "pre-wrap",
                lineHeight: 1.45,
                flex: 1,
                fontSize: { xs: "1.25rem", md: "1.65rem" },
              }}
            >
              {currentQuestion.question}
            </Typography>
            {currentQuestion.image && (
              <Box
                component="img"
                src={currentQuestion.image}
                alt="question"
                sx={{
                  maxWidth: "40%",
                  maxHeight: 260,
                  objectFit: "contain",
                  borderRadius: 2,
                  bgcolor: "#fff",
                  p: 1,
                  boxShadow: 2,
                }}
              />
            )}
          </Stack>
        </GreenPanel>
      </Box>

      {/* Status Notice for Contestants */}
      {!isStage && !showResult && (
        <Box>
          {timer.isIdle && (
            <Chip
              icon={<HourglassEmptyIcon sx={{ color: "#fff !important" }} />}
              label="Chờ MC bắt đầu tính giờ để chọn đáp án..."
              sx={{
                bgcolor: "rgba(217, 119, 6, 0.92)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.95rem",
                py: 2.2,
                px: 1.5,
              }}
            />
          )}
          {isAnswered && (
            <Chip
              icon={<CheckCircleIcon sx={{ color: "#fff !important" }} />}
              label={`Đã chốt đáp án ${selected} — chờ công bố kết quả`}
              sx={{
                bgcolor: "rgba(22, 163, 74, 0.92)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.95rem",
                py: 2.2,
                px: 1.5,
              }}
            />
          )}
        </Box>
      )}

      {/* Choices Grid */}
      <Grid
        container
        rowSpacing={2.5}
        columnSpacing={3}
        width="100%"
        maxWidth={1360}
      >
        {currentQuestion.choices.map((choice) => (
          <Grid size={{ xs: 12, sm: 6 }} key={choice.label}>
            <ChoiceItem
              label={choice.label}
              text={choice.text}
              selected={selected === choice.label}
              disabled={!canSubmit}
              correctLabel={currentQuestion.correctAnswer || ""}
              showResult={showResult}
              onSelect={() => handleSelect(choice.label)}
            />
          </Grid>
        ))}
      </Grid>

      {/* Answer Reveal / Fastest Teams Footer Strip */}
      <Box width="100%" maxWidth={1360} minHeight={52}>
        {showResult && (
          <Stack spacing={1.5} alignItems="center">
            {rankedCorrect.length > 0 ? (
              <Stack
                direction="row"
                spacing={1.5}
                flexWrap="wrap"
                justifyContent="center"
                useFlexGap
              >
                {rankedCorrect.map((ans, idx) => {
                  const medal =
                    idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "✓";
                  const pts =
                    ans.pointsAwarded ??
                    (idx === 0 ? 20 : idx === 1 ? 15 : idx === 2 ? 10 : 5);
                  const sec = ans.elapsedMs
                    ? ` • ${(ans.elapsedMs / 1000).toFixed(1)}s`
                    : "";
                  return (
                    <Chip
                      key={ans.teamName}
                      label={`${medal} ${ans.teamName} (+${pts}đ${sec})`}
                      sx={{
                        bgcolor:
                          idx === 0
                            ? "#f59e0b"
                            : "rgba(22, 163, 74, 0.92)",
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: "0.95rem",
                        height: 38,
                        px: 1,
                        boxShadow: 3,
                      }}
                    />
                  );
                })}
              </Stack>
            ) : (
              <Chip
                label="Chưa có đội nào trả lời đúng câu hỏi này"
                sx={{
                  bgcolor: "rgba(15, 23, 42, 0.78)",
                  color: "#e2e8f0",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  height: 36,
                }}
              />
            )}

            {currentQuestion.explanation && (
              <Box
                sx={{
                  bgcolor: "rgba(255,255,255,0.92)",
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  borderLeft: "5px solid #2f846f",
                  maxWidth: 1000,
                }}
              >
                <Typography fontSize="0.95rem" color="#1e293b" fontWeight={600}>
                  Giải thích: {currentQuestion.explanation}
                </Typography>
              </Box>
            )}
          </Stack>
        )}
      </Box>
    </Stack>
  );
};

export const GreenPanel = ({ children }: { children: ReactNode }) => {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        minHeight: "155px",
        backgroundColor: "#E6E7E8",
        borderRadius: "0 35px 0 35px",
        clipPath:
          "polygon(35px 0%, 100% 0%, 100% calc(100% - 35px), calc(100% - 35px) 100%, 0% 100%, 0% 35px)",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "center",
        p: "7px",
        boxShadow: "0 12px 30px rgba(0,0,0,0.28)",
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          backgroundColor: "#A8D59C",
          borderRadius: "0 30px 0 30px",
          clipPath:
            "polygon(30px 0%, 100% 0%, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0% 100%, 0% 30px)",
          display: "flex",
          alignItems: "center",
          padding: "28px 36px",
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export const TimerDisplay = ({
  time,
  status = "running",
  size = "medium",
}: {
  time: number;
  status?: string;
  size?: "medium" | "large";
}) => {
  const isUrgent = status === "running" && time > 0 && time <= 5;
  const dim = size === "large" ? { w: 120, h: 112, fs: "4rem", b: 10 } : { w: 92, h: 86, fs: "3rem", b: 8 };

  const digitColor =
    status === "idle"
      ? "#94a3b8"
      : time > 10
        ? "#07FC06"
        : time >= 6
          ? "#FFF812"
          : "#FD1102";

  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      bgcolor="#000000"
      borderRadius="50%"
      height={`${dim.h}px`}
      width={`${dim.w}px`}
      border={`${dim.b}px solid ${isUrgent ? "#ef4444" : "#01BF63"}`}
      sx={{
        boxShadow: isUrgent
          ? "0 0 24px rgba(239, 68, 68, 0.75)"
          : "0 6px 20px rgba(0,0,0,0.45)",
        transition: "border-color 0.2s, box-shadow 0.2s",
        animation: isUrgent ? "pulseTimer 0.7s infinite alternate" : "none",
        "@keyframes pulseTimer": {
          from: { transform: "scale(1)" },
          to: { transform: "scale(1.07)" },
        },
      }}
    >
      <Typography
        sx={{
          fontFamily: "'Digital7', monospace",
          fontSize: dim.fs,
          lineHeight: 1,
          color: digitColor,
        }}
      >
        {time}
      </Typography>
    </Stack>
  );
};

type ChoiceItemProps = {
  label: string;
  text: string;
  selected: boolean;
  disabled: boolean;
  showResult: boolean;
  correctLabel: string;
  onSelect: () => void;
};

const ChoiceItem = ({
  label,
  text,
  selected,
  disabled,
  showResult,
  correctLabel,
  onSelect,
}: ChoiceItemProps) => {
  const isCorrect = label === correctLabel;

  let mainBg = "#2f846f";
  let shadowBg = "#1e5d4d";

  if (showResult) {
    if (isCorrect) {
      mainBg = "#16a34a";
      shadowBg = "#15803d";
    } else if (selected && !isCorrect) {
      mainBg = "#dc2626";
      shadowBg = "#991b1b";
    } else {
      mainBg = "#475569";
      shadowBg = "#334155";
    }
  } else if (selected) {
    mainBg = "#0284c7";
    shadowBg = "#0369a1";
  }

  return (
    <Box
      onClick={onSelect}
      sx={{
        position: "relative",
        width: "100%",
        minHeight: "94px",
        cursor: disabled ? "default" : "pointer",
        transition: "transform 0.18s ease, opacity 0.2s ease",
        "&:hover": {
          transform: disabled ? "none" : "translateY(-4px) scale(1.01)",
        },
        opacity: showResult && !selected && !isCorrect ? 0.65 : 1,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          bottom: -6,
          left: 0,
          right: 0,
          top: 6,
          backgroundColor: shadowBg,
          borderRadius: "32px",
        }}
      />

      <Box
        sx={{
          position: "relative",
          minHeight: "94px",
          backgroundColor: mainBg,
          borderRadius: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingX: 3.5,
          paddingY: 2,
          gap: 2,
          color: "white",
          border:
            selected || (showResult && isCorrect)
              ? "3px solid #ffffff"
              : "2px solid rgba(255,255,255,0.22)",
          boxShadow:
            showResult && isCorrect
              ? "0 0 24px rgba(34, 197, 94, 0.7)"
              : "none",
        }}
      >
        <Typography
          fontSize={{ xs: "1.05rem", md: "1.28rem" }}
          fontWeight={700}
          sx={{ lineHeight: 1.35, wordBreak: "break-word" }}
        >
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 34,
              height: 34,
              borderRadius: "50%",
              bgcolor: "rgba(255,255,255,0.22)",
              mr: 1.5,
              fontWeight: 900,
            }}
          >
            {label}
          </Box>
          {text}
        </Typography>

        <Box sx={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
          {showResult && isCorrect ? (
            <CheckCircleIcon sx={{ fontSize: 32, color: "#fff" }} />
          ) : showResult && selected && !isCorrect ? (
            <CancelIcon sx={{ fontSize: 32, color: "#fff" }} />
          ) : (
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: "8px",
                border: "2px solid rgba(255,255,255,0.8)",
                backgroundColor: selected ? "white" : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: mainBg,
                fontWeight: 900,
              }}
            >
              {selected && "✓"}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};
