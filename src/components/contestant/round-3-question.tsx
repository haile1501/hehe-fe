import { Contest } from "@/types/contest";
import { useSyncedTimer } from "@/hooks/use-synced-timer";
import { getContrastColor, getRound3Finalists } from "@/utils/contest-steps";
import { TimerDisplay } from "./round-1-question";
import { Box, Chip, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { ReactNode } from "react";

type Round3QuestionProps = {
  contest: Contest;
  clockOffset: number;
  mode: "stage" | "contestant";
  teamName?: string | null;
  isPreview?: boolean;
  onTimerTick?: (secondsLeft: number) => void;
};

export const Round3Question = ({
  contest,
  clockOffset,
  mode,
  teamName,
  isPreview = false,
  onTimerTick,
}: Round3QuestionProps) => {
  const qIdx = contest.round3.currentQuestion;
  const currentQuestion = contest.round3.questions[qIdx];
  const finalists = getRound3Finalists(contest);
  const isFinalist =
    mode === "stage" ||
    !teamName ||
    finalists.some((t) => t.name === teamName);

  const timer = useSyncedTimer({
    timer: contest.timer,
    clockOffset,
    onSecondTick: isPreview ? undefined : onTimerTick,
  });

  if (!currentQuestion) return null;

  const isAnswerVisible =
    contest.currentState === "show-answer" ||
    contest.currentState === "grading";
  const isGrading = contest.currentState === "grading";

  const answerText =
    currentQuestion.correctAnswer ||
    currentQuestion.choices?.[0]?.text ||
    "(Chưa cập nhật đáp án)";

  return (
    <Stack
      width="100%"
      height="100%"
      direction="column"
      spacing={2.5}
      px={4}
      py={3.5}
      boxSizing="border-box"
    >
      {/* Top Header: Round 3 Finalists Bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        width="100%"
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            label={`VÒNG 3 • CHUNG KẾT • CÂU ${qIdx + 1} / ${contest.round3.questions.length}`}
            sx={{
              bgcolor: "#b91c1c",
              color: "#fff",
              fontWeight: 900,
              fontSize: "1rem",
              height: 40,
              px: 1.5,
              border: "2px solid rgba(255,255,255,0.5)",
            }}
          />
          {!isFinalist && mode === "contestant" && (
            <Chip
              label="Chế độ theo dõi Vòng Chung Kết"
              sx={{
                bgcolor: "rgba(15, 23, 42, 0.8)",
                color: "#fbbf24",
                fontWeight: 700,
                height: 38,
              }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1.5} alignItems="center">
          {finalists.map((t, idx) => (
            <Stack
              key={t.name}
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Chip
                label={t.name}
                sx={{
                  bgcolor: t.color || "#2f846f",
                  color: getContrastColor(t.color),
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  height: 36,
                  border: "2px solid rgba(255,255,255,0.7)",
                }}
              />
              {idx === 0 && finalists.length > 1 && (
                <Typography
                  fontWeight={900}
                  color="#fbbf24"
                  sx={{ textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}
                >
                  VS
                </Typography>
              )}
            </Stack>
          ))}
        </Stack>
      </Stack>

      {/* Main Content Split */}
      <Stack direction="row" spacing={4} flex={1} minHeight={0}>
        {/* LEFT COLUMN: CASE-STUDY ARTICLE PANEL */}
        <Stack position="relative" flex={1} height="100%" minHeight={0}>
          <Stack
            width="100%"
            height="100%"
            position="absolute"
            zIndex={3}
            bottom={10}
            right={10}
            border="4px solid #000000"
            sx={{ pointerEvents: "none" }}
          />

          <Stack
            width="100%"
            height="100%"
            bgcolor="#A8D59C"
            zIndex={2}
            px={3.5}
            py={3}
            border="4px solid #000000"
            boxSizing="border-box"
            minHeight={0}
          >
            <Typography fontSize="1.45rem" fontWeight={800} color="#0f172a" mb={2}>
              CÂU HỎI {qIdx + 1}:
            </Typography>

            <Stack
              direction="column"
              spacing={2.5}
              flex={1}
              sx={{ overflowY: "auto", pr: 1 }}
              justifyContent="flex-start"
            >
              <Typography
                fontSize={{ xs: "1.15rem", md: "1.48rem" }}
                lineHeight={1.6}
                color="#111827"
                fontWeight={500}
                sx={{
                  whiteSpace: "pre-wrap",
                  textAlign: "justify",
                }}
              >
                {currentQuestion.question}
              </Typography>
              {currentQuestion.image && (
                <Box
                  component="img"
                  src={currentQuestion.image}
                  alt="case study"
                  sx={{
                    alignSelf: "center",
                    width: "auto",
                    maxWidth: "70%",
                    maxHeight: "320px",
                    objectFit: "contain",
                    bgcolor: "#fff",
                    p: 1,
                    borderRadius: 2,
                    boxShadow: 2,
                  }}
                />
              )}
            </Stack>
          </Stack>

          <Stack
            width="100%"
            height="100%"
            bgcolor="#000000"
            position="absolute"
            zIndex={1}
            top={10}
            left={10}
          />
        </Stack>

        {/* RIGHT COLUMN: SYNCED TIMER + ANSWER PANEL */}
        <Stack
          width="28%"
          minWidth={260}
          height="100%"
          justifyContent="space-between"
          alignItems="center"
          spacing={3}
        >
          <Stack alignItems="center" spacing={1.5} width="100%">
            <TimerDisplay
              time={timer.remainingSeconds}
              status={timer.status}
              size="large"
            />
            <Chip
              label={
                timer.isRunning
                  ? "ĐANG TÍNH GIỜ"
                  : timer.isPaused
                    ? "TẠM DỪNG"
                    : timer.isEnded
                      ? "HẾT GIỜ"
                      : `SẴN SÀNG (${timer.duration}s)`
              }
              size="small"
              sx={{
                bgcolor: timer.isRunning
                  ? "#16a34a"
                  : timer.isPaused
                    ? "#d97706"
                    : "rgba(15, 23, 42, 0.8)",
                color: "#fff",
                fontWeight: 800,
              }}
            />
          </Stack>

          {/* Answer Box — shown cleanly in show-answer AND stays cleanly shown during grading */}
          <Box width="100%" flex={1} maxHeight="56%" display="flex" flexDirection="column" justifyContent="flex-end" gap={1.5}>
            {isAnswerVisible && (
              <AnswerGreenPanel>
                <Stack
                  alignItems="center"
                  textAlign="center"
                  spacing={1.5}
                  sx={{ overflowY: "auto", maxHeight: "100%", py: 1 }}
                >
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <CheckCircleOutlineIcon sx={{ color: "#15803d" }} />
                    <Typography
                      fontSize="1.05rem"
                      fontWeight={900}
                      color="#15803d"
                      sx={{ textTransform: "uppercase", letterSpacing: 1 }}
                    >
                      Đáp án chính thức
                    </Typography>
                  </Stack>
                  <Typography
                    fontSize={{ xs: "1.15rem", md: "1.45rem" }}
                    fontWeight={800}
                    color="#0f172a"
                    sx={{ whiteSpace: "pre-wrap" }}
                  >
                    {answerText}
                  </Typography>
                </Stack>
              </AnswerGreenPanel>
            )}

            {isGrading && (
              <Chip
                icon={<EditNoteIcon sx={{ color: "#fff !important" }} />}
                label="Ban Giám Khảo đang tổng hợp điểm..."
                sx={{
                  bgcolor: "rgba(234, 88, 12, 0.94)",
                  color: "#fff",
                  fontWeight: 800,
                  height: 40,
                  fontSize: "0.95rem",
                  boxShadow: 4,
                }}
              />
            )}
          </Box>
        </Stack>
      </Stack>
    </Stack>
  );
};

const AnswerGreenPanel = ({ children }: { children: ReactNode }) => {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        flex: 1,
        backgroundColor: "#000",
        borderRadius: "0 35px 0 35px",
        clipPath:
          "polygon(35px 0%, 100% 0%, 100% calc(100% - 35px), calc(100% - 35px) 100%, 0% 100%, 0% 35px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: "5px",
        animation: "revealPop 0.35s ease-out",
        "@keyframes revealPop": {
          from: { opacity: 0, transform: "scale(0.92)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          backgroundColor: "#A8D59C",
          borderRadius: "0 30px 0 30px",
          clipPath:
            "polygon(30px 0%, 100% 0%, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0% 100%, 0% 30px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 3,
          py: 2,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
