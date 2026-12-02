import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import { Contest } from "@/types/contest";

type RoundNavigatorProps = {
  contest: Contest;
  onJump: (target: {
    round: number;
    questionIndex?: number;
    state?: string;
    reviewMode?: boolean;
  }) => void;
};

export const RoundNavigator = ({ contest, onJump }: RoundNavigatorProps) => {
  const currentTab = !contest.isStarted
    ? 0
    : contest.currentState === "final-result" || contest.currentRound === 4
      ? 4
      : contest.currentRound;

  const [viewTab, setViewTab] = useState<number>(currentTab);

  useEffect(() => {
    setViewTab(currentTab);
  }, [currentTab]);

  return (
    <Paper
      elevation={2}
      sx={{ p: 2, borderRadius: 3, border: "1px solid #e2e8f0" }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <HistoryIcon fontSize="small" color="primary" />
          <Typography variant="subtitle2" fontWeight={800}>
            Điều hướng tự do & Xem lại câu hỏi (Khiếu nại)
          </Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          Bấm vào bất kỳ câu hoặc bước nào để nhảy tới ngay
        </Typography>
      </Stack>

      <Tabs
        value={viewTab}
        onChange={(_, v) => setViewTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          minHeight: 36,
          mb: 1.5,
          borderBottom: "1px solid #e2e8f0",
          "& .MuiTab-root": { minHeight: 36, py: 0.5, fontWeight: 700, fontSize: "0.82rem" },
        }}
      >
        <Tab label="Phòng chờ" value={0} />
        <Tab label={`Vòng 1 (${contest.round1.questions.length})`} value={1} />
        <Tab label={`Vòng 2 (${contest.round2.questions.length})`} value={2} />
        <Tab label={`Vòng 3 (${contest.round3.questions.length})`} value={3} />
        <Tab label="Tổng kết" value={4} />
      </Tabs>

      {viewTab === 0 && (
        <Button
          size="small"
          variant={!contest.isStarted ? "contained" : "outlined"}
          onClick={() => onJump({ round: 1, state: "waiting" })}
        >
          Về màn hình Phòng chờ
        </Button>
      )}

      {viewTab === 1 && (
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
            {contest.round1.questions.map((q, idx) => {
              const isActive =
                contest.isStarted &&
                contest.currentRound === 1 &&
                contest.round1.currentQuestion === idx;
              const isPlayed = (q.teamAnswers?.length || 0) > 0;
              return (
                <Tooltip
                  key={idx}
                  title={`Câu ${idx + 1}: ${q.question.slice(0, 60)}${isPlayed ? " (Đã có đáp án - mở ở chế độ xem lại)" : ""}`}
                >
                  <Button
                    size="small"
                    variant={isActive ? "contained" : "outlined"}
                    color={isActive ? "primary" : isPlayed ? "success" : "inherit"}
                    onClick={() =>
                      onJump({
                        round: 1,
                        questionIndex: idx,
                        state: "question",
                        reviewMode: isPlayed ? true : undefined,
                      })
                    }
                    sx={{ minWidth: 44, fontWeight: 800 }}
                  >
                    C{idx + 1}
                  </Button>
                </Tooltip>
              );
            })}
            {contest.round1.questions.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Chưa có câu hỏi Vòng 1
              </Typography>
            )}
          </Stack>

          {contest.isStarted &&
            contest.currentRound === 1 &&
            contest.round1.currentQuestion >= 0 && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Bước của Câu {contest.round1.currentQuestion + 1}:
                </Typography>
                {[
                  { key: "question", label: "1. Câu hỏi" },
                  { key: "show-answer", label: "2. Đáp án" },
                  { key: "score-board", label: "3. BXH" },
                ].map((st) => (
                  <Chip
                    key={st.key}
                    size="small"
                    label={st.label}
                    clickable
                    color={
                      contest.currentState === st.key ? "primary" : "default"
                    }
                    variant={
                      contest.currentState === st.key ? "filled" : "outlined"
                    }
                    onClick={() =>
                      onJump({
                        round: 1,
                        questionIndex: contest.round1.currentQuestion,
                        state: st.key,
                      })
                    }
                  />
                ))}
              </Stack>
            )}
        </Stack>
      )}

      {viewTab === 2 && (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {contest.round2.questions.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Chưa có câu hỏi Vòng 2
            </Typography>
          ) : (
            [
              { key: "assign-question", label: "1. Phân bổ câu hỏi" },
              { key: "question", label: "2. Bảng Ngôi sao & Chấm điểm" },
              { key: "score-board", label: "3. BXH Vòng 2" },
            ].map((st) => {
              const active =
                contest.isStarted &&
                contest.currentRound === 2 &&
                contest.currentState === st.key;
              return (
                <Button
                  key={st.key}
                  size="small"
                  variant={active ? "contained" : "outlined"}
                  onClick={() => onJump({ round: 2, state: st.key })}
                >
                  {st.label}
                </Button>
              );
            })
          )}
        </Stack>
      )}

      {viewTab === 3 && (
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
            {contest.round3.questions.map((q, idx) => {
              const isActive =
                contest.isStarted &&
                contest.currentRound === 3 &&
                contest.round3.currentQuestion === idx;
              const isGraded = contest.teams.some(
                (t) =>
                  t.isRound3Finalist &&
                  t.round3Scores?.[String(idx)] !== undefined,
              );
              return (
                <Tooltip
                  key={idx}
                  title={`Vòng 3 - Câu ${idx + 1}: ${q.question.slice(0, 60)}`}
                >
                  <Button
                    size="small"
                    variant={isActive ? "contained" : "outlined"}
                    color={isActive ? "error" : isGraded ? "success" : "inherit"}
                    onClick={() =>
                      onJump({
                        round: 3,
                        questionIndex: idx,
                        state: "question",
                      })
                    }
                    sx={{ minWidth: 44, fontWeight: 800 }}
                  >
                    C{idx + 1}
                  </Button>
                </Tooltip>
              );
            })}
            {contest.round3.questions.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Chưa có câu hỏi Vòng 3
              </Typography>
            )}
          </Stack>

          {contest.isStarted &&
            contest.currentRound === 3 &&
            contest.round3.currentQuestion >= 0 && (
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Luồng Câu {contest.round3.currentQuestion + 1}:
                </Typography>
                {[
                  { key: "question", label: "1. Chiếu câu hỏi" },
                  { key: "show-answer", label: "2. Chiếu đáp án" },
                  { key: "grading", label: "3. Nhập điểm" },
                  { key: "score-board", label: "4. BXH (2 đội)" },
                ].map((st) => (
                  <Chip
                    key={st.key}
                    size="small"
                    label={st.label}
                    clickable
                    color={
                      contest.currentState === st.key ? "error" : "default"
                    }
                    variant={
                      contest.currentState === st.key ? "filled" : "outlined"
                    }
                    onClick={() =>
                      onJump({
                        round: 3,
                        questionIndex: contest.round3.currentQuestion,
                        state: st.key,
                      })
                    }
                  />
                ))}
              </Stack>
            )}
        </Stack>
      )}

      {viewTab === 4 && (
        <Box>
          <Button
            size="small"
            variant={
              contest.currentState === "final-result" ? "contained" : "outlined"
            }
            color="warning"
            onClick={() => onJump({ round: 4, state: "final-result" })}
          >
            Chiếu BXH Tổng Kết Chung Cuộc (Tất cả đội)
          </Button>
        </Box>
      )}
    </Paper>
  );
};
