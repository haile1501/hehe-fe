import { Contest } from "@/types/contest";
import { useSyncedTimer } from "@/hooks/use-synced-timer";
import { TimerDisplay } from "./round-1-question";
import { Box, Chip, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

type Round2QuestionProps = {
  contest: Contest;
  clockOffset: number;
  mode: "stage" | "contestant";
  teamName?: string | null;
  isPreview?: boolean;
  onSelectStar?: (starIdx: number | null) => void;
  onTimerTick?: (secondsLeft: number) => void;
};

export const Round2Question = ({
  contest,
  clockOffset,
  mode,
  teamName,
  isPreview = false,
  onSelectStar,
  onTimerTick,
}: Round2QuestionProps) => {
  const round2 = contest.round2;
  const allQuestions = round2.questions || [];
  const activeStarIndex = round2.activeStarIndex ?? null;
  const completedStars = new Set(round2.completedStars || []);
  const showAnswerOnStage = Boolean(round2.showAnswerOnStage);

  const timer = useSyncedTimer({
    timer: contest.timer,
    clockOffset,
    onSecondTick: isPreview ? undefined : onTimerTick,
  });

  const isStage = mode === "stage";

  // During assign-question state: show clean branded intro instead of blank screen
  if (contest.currentState === "assign-question") {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        height="100%"
        width="100%"
        spacing={3}
        px={4}
      >
        <Chip
          label="VÒNG 2"
          sx={{
            bgcolor: "#f59e0b",
            color: "#111827",
            fontWeight: 900,
            fontSize: "1.1rem",
            height: 40,
            px: 2,
          }}
        />
        <Box
          sx={{
            bgcolor: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(10px)",
            px: 6,
            py: 4,
            borderRadius: 4,
            textAlign: "center",
            maxWidth: 680,
            boxShadow: 8,
          }}
        >
          <Typography variant="h3" fontWeight={900} color="#2f846f" gutterBottom>
            CHỌN NGÔI SAO HY VỌNG
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            {isStage
              ? "Ban Tổ Chức đang phân bổ gói câu hỏi cho các đội thi..."
              : "Chờ Ban Tổ Chức mở gói câu hỏi của đội bạn..."}
          </Typography>
        </Box>
      </Stack>
    );
  }

  // CONTESTANT VIEW: show their own assigned question (BUG FIXED: ?? -1 instead of || -1!)
  if (!isStage) {
    const team = contest.teams.find((item) => item.name === teamName);
    const assignedQuestionIndex = team?.assignedRound2Question ?? -1;

    if (assignedQuestionIndex < 0 || !allQuestions[assignedQuestionIndex]) {
      return (
        <Stack
          alignItems="center"
          justifyContent="center"
          height="100%"
          width="100%"
          px={4}
        >
          <Box
            sx={{
              bgcolor: "rgba(255,255,255,0.92)",
              px: 5,
              py: 4,
              borderRadius: 4,
              textAlign: "center",
              maxWidth: 520,
              boxShadow: 6,
            }}
          >
            <Typography variant="h5" fontWeight={800} color="#2f846f" gutterBottom>
              VÒNG 2 • {teamName}
            </Typography>
            <Typography color="text.secondary">
              Đội của bạn chưa được phân bổ câu hỏi Vòng 2. Vui lòng chờ Ban Tổ Chức.
            </Typography>
          </Box>
        </Stack>
      );
    }

    const question = allQuestions[assignedQuestionIndex];

    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        height="100%"
        width="100%"
        spacing={3}
        px={5}
        py={4}
        boxSizing="border-box"
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          width="100%"
          maxWidth={1280}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip
              label={`VÒNG 2 • NGÔI SAO SỐ ${assignedQuestionIndex + 1}`}
              sx={{
                bgcolor: "#f59e0b",
                color: "#111827",
                fontWeight: 900,
                fontSize: "1.05rem",
                height: 40,
                px: 1.5,
              }}
            />
            <Chip
              label={`Đội: ${teamName}`}
              sx={{
                bgcolor: "rgba(0,0,0,0.68)",
                color: "#fff",
                fontWeight: 700,
                height: 40,
              }}
            />
          </Stack>
          {(timer.isRunning || timer.isPaused) && (
            <TimerDisplay time={timer.remainingSeconds} status={timer.status} />
          )}
        </Stack>

        <Box sx={{ width: "100%", maxWidth: 1280 }}>
          <Round2GreenPanel>
            <Stack
              direction={question.image ? "row" : "column"}
              alignItems="center"
              justifyContent="center"
              spacing={3}
              width="100%"
              height="100%"
            >
              <Typography
                fontSize={{ xs: "1.25rem", md: "1.75rem" }}
                textAlign={question.image ? "left" : "center"}
                flex={1}
                fontWeight={700}
                color="#111827"
                sx={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}
              >
                {question.question}
              </Typography>
              {question.image && (
                <Box
                  component="img"
                  src={question.image}
                  alt="round2"
                  sx={{
                    maxWidth: "44%",
                    maxHeight: 340,
                    objectFit: "contain",
                    borderRadius: 2,
                    bgcolor: "#fff",
                    p: 1,
                    boxShadow: 2,
                  }}
                />
              )}
            </Stack>
          </Round2GreenPanel>
        </Box>
      </Stack>
    );
  }

  // STAGE VIEW: Active star opened remotely by Admin!
  if (activeStarIndex !== null && allQuestions[activeStarIndex]) {
    const currentQuestion = allQuestions[activeStarIndex];
    const assignedTeam = contest.teams.find(
      (t) => t.assignedRound2Question === activeStarIndex,
    );
    const refAnswer =
      currentQuestion.correctAnswer || currentQuestion.choices?.[0]?.text || "";

    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        height="100%"
        width="100%"
        spacing={3}
        px={5}
        py={4}
        boxSizing="border-box"
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          width="100%"
          maxWidth={1320}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Chip
              label={`VÒNG 2 • NGÔI SAO SỐ ${activeStarIndex + 1}`}
              sx={{
                bgcolor: "#f59e0b",
                color: "#111827",
                fontWeight: 900,
                fontSize: "1.1rem",
                height: 42,
                px: 1.5,
              }}
            />
            {assignedTeam && (
              <Chip
                label={`Đội thi: ${assignedTeam.name}`}
                sx={{
                  bgcolor: assignedTeam.color || "#2f846f",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: "1.05rem",
                  height: 42,
                  px: 1.5,
                  border: "2px solid rgba(255,255,255,0.65)",
                }}
              />
            )}
          </Stack>

          {(timer.isRunning || timer.isPaused || timer.isEnded) && (
            <TimerDisplay time={timer.remainingSeconds} status={timer.status} />
          )}
        </Stack>

        <Box sx={{ width: "100%", maxWidth: 1320 }}>
          <Round2GreenPanel>
            <Stack
              direction={currentQuestion.image ? "row" : "column"}
              alignItems="center"
              justifyContent="center"
              spacing={3}
              width="100%"
            >
              <Typography
                fontSize={{ xs: "1.35rem", md: "1.85rem" }}
                textAlign={currentQuestion.image ? "left" : "center"}
                flex={1}
                fontWeight={700}
                color="#111827"
                sx={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}
              >
                {currentQuestion.question}
              </Typography>
              {currentQuestion.image && (
                <Box
                  component="img"
                  src={currentQuestion.image}
                  alt="star question"
                  sx={{
                    maxWidth: "45%",
                    maxHeight: 360,
                    objectFit: "contain",
                    borderRadius: 2,
                    bgcolor: "#fff",
                    p: 1,
                    boxShadow: 2,
                  }}
                />
              )}
            </Stack>
          </Round2GreenPanel>
        </Box>

        {showAnswerOnStage && refAnswer && (
          <Box
            sx={{
              width: "100%",
              maxWidth: 1320,
              bgcolor: "rgba(255,255,255,0.95)",
              borderRadius: 3,
              px: 4,
              py: 2.5,
              borderLeft: "8px solid #16a34a",
              boxShadow: 6,
            }}
          >
            <Typography
              variant="overline"
              fontWeight={900}
              color="#15803d"
              fontSize="0.9rem"
            >
              GỢI Ý / ĐÁP ÁN CHÍNH THỨC
            </Typography>
            <Typography
              variant="h5"
              fontWeight={700}
              color="#111827"
              sx={{ whiteSpace: "pre-wrap" }}
            >
              {refAnswer}
            </Typography>
          </Box>
        )}
      </Stack>
    );
  }

  // STAGE VIEW: Star Selection Board (BUG FIXED: realIndex used for row 2!)
  const midIndex = Math.ceil(allQuestions.length / 2);
  const firstRow = allQuestions.slice(0, midIndex);
  const secondRow = allQuestions.slice(midIndex);

  return (
    <Box
      sx={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        px: 4,
        py: 3,
        boxSizing: "border-box",
      }}
    >
      <Chip
        label="VÒNG 2 • CHỌN NGÔI SAO"
        sx={{
          bgcolor: "rgba(15, 23, 42, 0.82)",
          color: "#fbbf24",
          fontWeight: 900,
          fontSize: "1.25rem",
          height: 48,
          px: 2.5,
          border: "2px solid #fbbf24",
        }}
      />

      <Stack
        direction="row"
        spacing={6}
        justifyContent="center"
        flexWrap="wrap"
        useFlexGap
      >
        {firstRow.map((_, idx) => (
          <StarItem
            key={idx}
            number={idx + 1}
            completed={completedStars.has(idx)}
            interactive={!isPreview && Boolean(onSelectStar)}
            onClick={() => !isPreview && onSelectStar?.(idx)}
          />
        ))}
      </Stack>

      {secondRow.length > 0 && (
        <Stack
          direction="row"
          spacing={6}
          justifyContent="center"
          flexWrap="wrap"
          useFlexGap
        >
          {secondRow.map((_, idx) => {
            const realIndex = midIndex + idx;
            return (
              <StarItem
                key={realIndex}
                number={realIndex + 1}
                completed={completedStars.has(realIndex)}
                interactive={!isPreview && Boolean(onSelectStar)}
                onClick={() => !isPreview && onSelectStar?.(realIndex)}
              />
            );
          })}
        </Stack>
      )}
    </Box>
  );
};

const StarItem = ({
  number,
  completed,
  interactive,
  onClick,
}: {
  number: number;
  completed: boolean;
  interactive: boolean;
  onClick: () => void;
}) => (
  <Box
    onClick={interactive ? onClick : undefined}
    sx={{
      cursor: interactive ? "pointer" : "default",
      transition: "all 0.3s ease",
      opacity: completed ? 0.45 : 1,
      filter: completed
        ? "grayscale(0.55)"
        : "drop-shadow(0px 8px 18px rgba(0,0,0,0.4))",
      "&:hover": interactive
        ? {
            transform: "scale(1.1) translateY(-8px)",
            filter: "drop-shadow(0px 14px 24px rgba(0,0,0,0.55))",
          }
        : {},
      position: "relative",
      width: 210,
      height: 210,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Box
      component="img"
      src="/assets/star.png"
      alt={`star ${number}`}
      sx={{
        width: "100%",
        height: "100%",
        position: "absolute",
        objectFit: "contain",
      }}
    />
    <Typography
      variant="h2"
      sx={{
        zIndex: 1,
        fontWeight: 900,
        color: "#334155",
        mt: 1,
        textShadow: "1px 1px 4px rgba(255,255,255,0.9)",
      }}
    >
      {number}
    </Typography>
    {completed && (
      <CheckCircleIcon
        sx={{
          position: "absolute",
          top: 16,
          right: 16,
          zIndex: 2,
          fontSize: 40,
          color: "#16a34a",
          bgcolor: "#fff",
          borderRadius: "50%",
        }}
      />
    )}
  </Box>
);

const Round2GreenPanel = ({ children }: { children: React.ReactNode }) => (
  <Box
    sx={{
      position: "relative",
      width: "100%",
      minHeight: "300px",
      bgcolor: "#E6E7E8",
      borderRadius: "0 40px 0 40px",
      clipPath:
        "polygon(40px 0%, 100% 0%, 100% calc(100% - 40px), calc(100% - 40px) 100%, 0% 100%, 0% 40px)",
      display: "flex",
      alignItems: "stretch",
      justifyContent: "center",
      p: "8px",
      boxShadow: "0 14px 36px rgba(0,0,0,0.3)",
    }}
  >
    <Box
      sx={{
        width: "100%",
        minHeight: "284px",
        bgcolor: "#A8D59C",
        borderRadius: "0 35px 0 35px",
        clipPath:
          "polygon(35px 0%, 100% 0%, 100% calc(100% - 35px), calc(100% - 35px) 100%, 0% 100%, 0% 35px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 5,
        py: 4,
      }}
    >
      {children}
    </Box>
  </Box>
);
