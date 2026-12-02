import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import GroupsIcon from "@mui/icons-material/Groups";
import ReplayIcon from "@mui/icons-material/Replay";
import { Contest, Round3ScoreMode } from "@/types/contest";
import { getRound3Finalists } from "@/utils/contest-steps";

type Round3ControlPanelProps = {
  contest: Contest;
  onSaveRound3Scores: (payload: {
    questionIndex: number;
    scores: Record<string, number>;
    advanceToScoreboard?: boolean;
  }) => void;
  onSaveFinalists: (teamNames: string[]) => void;
  onChangeScoreMode: (mode: Round3ScoreMode) => void;
  onResetCurrentQuestion: () => void;
};

const QUICK_POINTS = [0, 10, 20, 30, 50];

export const Round3ControlPanel = ({
  contest,
  onSaveRound3Scores,
  onSaveFinalists,
  onChangeScoreMode,
  onResetCurrentQuestion,
}: Round3ControlPanelProps) => {
  const qIdx = contest.round3.currentQuestion;
  const question = contest.round3.questions[qIdx];
  const finalists = getRound3Finalists(contest);
  const scoreMode = contest.settings?.round3ScoreMode || "separate";

  const [scores, setScores] = useState<Record<string, number>>({});
  const [finalistModalOpen, setFinalistModalOpen] = useState(false);
  const [draftFinalists, setDraftFinalists] = useState<string[]>([]);

  useEffect(() => {
    const map: Record<string, number> = {};
    finalists.forEach((t) => {
      map[t.name] = t.round3Scores?.[String(qIdx)] ?? 0;
    });
    setScores(map);
  }, [qIdx, contest.teams]);

  if (!question) return null;

  const officialAnswer =
    question.correctAnswer ||
    question.choices?.[0]?.text ||
    "(Chưa nhập đáp án trong đề thi)";

  const isGradingStep = contest.currentState === "grading";
  const isAnswerStep = contest.currentState === "show-answer";
  const isQuestionStep = contest.currentState === "question";

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 3,
        border: isGradingStep ? "2px solid #ed6c02" : "1px solid #e2e8f0",
      }}
    >
      <Stack spacing={2}>
        {/* Header: Finalists + Score Mode */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1}
        >
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle2" fontWeight={800} color="error">
              Vòng 3 • Câu {qIdx + 1}/{contest.round3.questions.length}
            </Typography>
            {finalists.map((t) => (
              <Chip
                key={t.name}
                size="small"
                label={`${t.name}: ${scoreMode === "cumulative" ? t.totalScore : t.round3Score || 0}đ`}
                sx={{
                  bgcolor: t.color || "#2f846f",
                  color: "#fff",
                  fontWeight: 800,
                }}
              />
            ))}
          </Stack>

          <Stack direction="row" spacing={0.8}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<GroupsIcon />}
              onClick={() => {
                setDraftFinalists(finalists.map((t) => t.name));
                setFinalistModalOpen(true);
              }}
            >
              Đổi 2 đội CK
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<ReplayIcon />}
              onClick={onResetCurrentQuestion}
            >
              Thi lại câu
            </Button>
          </Stack>
        </Stack>

        {/* Score Mode Toggle */}
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            BXH Vòng 3 hiển thị:
          </Typography>
          <ButtonGroup size="small">
            <Button
              variant={scoreMode === "separate" ? "contained" : "outlined"}
              onClick={() => onChangeScoreMode("separate")}
            >
              Điểm V3 riêng (từ 0)
            </Button>
            <Button
              variant={scoreMode === "cumulative" ? "contained" : "outlined"}
              onClick={() => onChangeScoreMode("cumulative")}
            >
              Cộng dồn từ V1–V2
            </Button>
          </ButtonGroup>
        </Stack>

        {/* Official Answer Cheat-sheet for MC / Operator */}
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: "#f0fdf4",
            border: "1px solid #86efac",
          }}
        >
          <Typography
            variant="caption"
            fontWeight={900}
            color="#15803d"
            sx={{ textTransform: "uppercase" }}
          >
            Đáp án chính thức (Chỉ hiển thị ở máy điều khiển cho tới bước Chiếu đáp án):
          </Typography>
          <Typography
            variant="body2"
            fontWeight={700}
            color="#0f172a"
            sx={{ mt: 0.4, whiteSpace: "pre-wrap" }}
          >
            {officialAnswer}
          </Typography>
        </Box>

        {/* Guidance during Step 1 (Question) */}
        {isQuestionStep && (
          <Alert severity="info" sx={{ py: 0.5 }}>
            <strong>Bước 1/4 — Chiếu câu hỏi:</strong> Bấm đếm giờ cho 2 đội trả
            lời. Xong xuôi bấm <strong>"CHIẾU ĐÁP ÁN"</strong> trước khi nhập
            điểm!
          </Alert>
        )}

        {/* Grading Panel — Focused for ONLY the 2 Finalists during Show Answer & Grading! */}
        {(isGradingStep || isAnswerStep || contest.currentState === "score-board") && (
          <>
            <Divider />
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight={800}
                color={isGradingStep ? "warning.dark" : "text.primary"}
                mb={1}
              >
                {isGradingStep
                  ? `Bước 3/4 — Nhập điểm Câu ${qIdx + 1} cho 2 đội Chung kết`
                  : `Điểm Câu ${qIdx + 1} của 2 đội Chung kết`}
              </Typography>

              <Stack spacing={1.5}>
                {finalists.map((team) => {
                  const val = scores[team.name] ?? 0;
                  return (
                    <Box
                      key={team.name}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#f8fafc",
                        borderLeft: `5px solid ${team.color || "#2f846f"}`,
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={1}
                      >
                        <Typography fontWeight={800}>{team.name}</Typography>
                        <TextField
                          type="number"
                          size="small"
                          label="Điểm câu này"
                          value={val}
                          onChange={(e) =>
                            setScores((prev) => ({
                              ...prev,
                              [team.name]: Number(e.target.value) || 0,
                            }))
                          }
                          sx={{ width: 115 }}
                          inputProps={{
                            style: { textAlign: "right", fontWeight: 900 },
                          }}
                        />
                      </Stack>

                      <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                        {QUICK_POINTS.map((pt) => (
                          <Chip
                            key={pt}
                            size="small"
                            label={pt === 0 ? "0đ" : `+${pt}đ`}
                            clickable
                            color={val === pt ? "primary" : "default"}
                            variant={val === pt ? "filled" : "outlined"}
                            onClick={() =>
                              setScores((prev) => ({
                                ...prev,
                                [team.name]: pt,
                              }))
                            }
                            sx={{ fontWeight: 800 }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>

              <Stack direction="row" spacing={1.5} mt={2}>
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  startIcon={<LeaderboardIcon />}
                  onClick={() =>
                    onSaveRound3Scores({
                      questionIndex: qIdx,
                      scores,
                      advanceToScoreboard: true,
                    })
                  }
                  sx={{ fontWeight: 800, py: 1.2 }}
                >
                  Lưu điểm & Chiếu BXH Vòng 3
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<SaveIcon />}
                  onClick={() =>
                    onSaveRound3Scores({
                      questionIndex: qIdx,
                      scores,
                      advanceToScoreboard: false,
                    })
                  }
                >
                  Lưu
                </Button>
              </Stack>
            </Box>
          </>
        )}
      </Stack>

      {/* Finalist Selector Dialog */}
      <Dialog
        open={finalistModalOpen}
        onClose={() => setFinalistModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Chọn 2 đội thi đấu Vòng 3</DialogTitle>
        <DialogContent>
          <Stack spacing={0.5} mt={1}>
            {contest.teams.map((t) => {
              const checked = draftFinalists.includes(t.name);
              return (
                <FormControlLabel
                  key={t.name}
                  control={
                    <Checkbox
                      checked={checked}
                      onChange={() =>
                        setDraftFinalists((prev) =>
                          prev.includes(t.name)
                            ? prev.filter((n) => n !== t.name)
                            : [...prev, t.name],
                        )
                      }
                    />
                  }
                  label={`${t.name} (Tổng: ${t.totalScore}đ)`}
                />
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFinalistModalOpen(false)}>Huỷ</Button>
          <Button
            variant="contained"
            disabled={draftFinalists.length === 0}
            onClick={() => {
              onSaveFinalists(draftFinalists);
              setFinalistModalOpen(false);
            }}
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
