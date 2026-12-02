import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import SaveIcon from "@mui/icons-material/Save";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { Contest } from "@/types/contest";

type Round2ControlPanelProps = {
  contest: Contest;
  onSaveAssignments: (assignments: Record<string, number | null>) => void;
  onControlStar: (payload: {
    activeStarIndex?: number | null;
    toggleCompletedStar?: number;
    showAnswerOnStage?: boolean;
  }) => void;
  onSaveRound2Scores: (scores: Record<string, number>) => void;
  onSaveFinalists: (teamNames: string[]) => void;
};

export const Round2ControlPanel = ({
  contest,
  onSaveAssignments,
  onControlStar,
  onSaveRound2Scores,
  onSaveFinalists,
}: Round2ControlPanelProps) => {
  const [assignments, setAssignments] = useState<Record<string, number | null>>(
    {},
  );
  const [scores, setScores] = useState<Record<string, number>>({});
  const [selectedFinalists, setSelectedFinalists] = useState<string[]>([]);

  useEffect(() => {
    const initAssign: Record<string, number | null> = {};
    const initScores: Record<string, number> = {};
    contest.teams.forEach((t) => {
      initAssign[t.name] = t.assignedRound2Question ?? null;
      initScores[t.name] = t.round2Score ?? 0;
    });
    setAssignments(initAssign);
    setScores(initScores);

    const marked = contest.teams
      .filter((t) => t.isRound3Finalist)
      .map((t) => t.name);
    if (marked.length > 0) {
      setSelectedFinalists(marked);
    } else {
      const top2 = [...contest.teams]
        .sort((a, b) => b.totalScore - a.totalScore)
        .slice(0, Math.min(2, contest.teams.length))
        .map((t) => t.name);
      setSelectedFinalists(top2);
    }
  }, [contest.teams]);

  // ===== STEP 1: ASSIGN QUESTIONS =====
  if (contest.currentState === "assign-question") {
    const usedIndices = Object.values(assignments).filter(
      (v): v is number => v !== null && v !== undefined,
    );

    const handleRandomAssign = () => {
      const indices = contest.round2.questions.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      const next: Record<string, number | null> = {};
      contest.teams.forEach((t, idx) => {
        next[t.name] = idx < indices.length ? indices[idx] : null;
      });
      setAssignments(next);
    };

    return (
      <Paper
        elevation={2}
        sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e2e8f0" }}
      >
        <Stack spacing={2}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="subtitle1" fontWeight={800} color="primary">
              Phân bổ câu hỏi Vòng 2 cho các đội
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ShuffleIcon />}
              onClick={handleRandomAssign}
            >
              Chia ngẫu nhiên
            </Button>
          </Stack>

          {contest.teams.map((team) => {
            const currentVal = assignments[team.name];
            return (
              <Stack key={team.name} direction="row" spacing={1.5} alignItems="center">
                <Typography
                  variant="body2"
                  fontWeight={700}
                  sx={{ minWidth: 110 }}
                >
                  {team.name}
                </Typography>
                <FormControl size="small" fullWidth>
                  <InputLabel>Ngôi sao / Câu hỏi</InputLabel>
                  <Select
                    label="Ngôi sao / Câu hỏi"
                    value={
                      currentVal !== null && currentVal !== undefined
                        ? currentVal
                        : ""
                    }
                    onChange={(e) =>
                      setAssignments((prev) => ({
                        ...prev,
                        [team.name]:
                          String(e.target.value) !== ""
                            ? Number(e.target.value)
                            : null,
                      }))
                    }
                  >
                    <MenuItem value="">
                      <em>Chưa phân bổ</em>
                    </MenuItem>
                    {contest.round2.questions.map((q, idx) => {
                      const taken =
                        usedIndices.includes(idx) && currentVal !== idx;
                      return (
                        <MenuItem key={idx} value={idx} disabled={taken}>
                          {`Ngôi sao ${idx + 1}: ${q.question.slice(0, 55)}`}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Stack>
            );
          })}

          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={() => onSaveAssignments(assignments)}
            sx={{ fontWeight: 700 }}
          >
            Lưu phân bổ câu hỏi
          </Button>
        </Stack>
      </Paper>
    );
  }

  // ===== STEP 3: ROUND 2 SCOREBOARD -> SELECT TOP 2 FINALISTS FOR ROUND 3 =====
  if (contest.currentState === "score-board") {
    const sorted = [...contest.teams].sort(
      (a, b) => b.totalScore - a.totalScore,
    );
    const toggleTeam = (name: string) => {
      setSelectedFinalists((prev) =>
        prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
      );
    };

    return (
      <Paper
        elevation={2}
        sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e2e8f0" }}
      >
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} alignItems="center">
            <EmojiEventsIcon color="warning" />
            <Typography variant="subtitle1" fontWeight={800}>
              Chọn 2 đội vào Chung kết (Vòng 3)
            </Typography>
          </Stack>
          <Alert severity="info" sx={{ py: 0.5 }}>
            Mặc định chọn Top 2 điểm cao nhất. BXH Vòng 3 sẽ chỉ hiển thị 2 đội
            này; các đội còn lại sẽ xuất hiện ở BXH Tổng kết cuối chương trình.
          </Alert>

          <Stack spacing={0.5}>
            {sorted.map((team, idx) => {
              const checked = selectedFinalists.includes(team.name);
              return (
                <Stack
                  key={team.name}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    px: 1.5,
                    py: 0.6,
                    borderRadius: 2,
                    bgcolor: checked ? "rgba(47,132,111,0.1)" : "#f8fafc",
                    border: checked
                      ? "1px solid #2f846f"
                      : "1px solid #e2e8f0",
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={checked}
                        onChange={() => toggleTeam(team.name)}
                      />
                    }
                    label={
                      <Typography variant="body2" fontWeight={700}>
                        #{idx + 1} • {team.name}
                      </Typography>
                    }
                  />
                  <Chip
                    size="small"
                    label={`${team.totalScore} điểm`}
                    sx={{ fontWeight: 800 }}
                  />
                </Stack>
              );
            })}
          </Stack>

          <Button
            variant="contained"
            color="warning"
            startIcon={<SaveIcon />}
            disabled={selectedFinalists.length === 0}
            onClick={() => onSaveFinalists(selectedFinalists)}
            sx={{ fontWeight: 800 }}
          >
            Xác nhận {selectedFinalists.length} đội vào Vòng 3
          </Button>
        </Stack>
      </Paper>
    );
  }

  // ===== STEP 2: REMOTE STAR CONTROLLER + ROUND 2 SCOREBOARD =====
  const activeStar = contest.round2.activeStarIndex ?? null;
  const completedSet = new Set(contest.round2.completedStars || []);
  const activeQuestion =
    activeStar !== null ? contest.round2.questions[activeStar] : null;
  const activeAnswer =
    activeQuestion?.correctAnswer || activeQuestion?.choices?.[0]?.text || "";

  return (
    <Paper
      elevation={2}
      sx={{ p: 2, borderRadius: 3, border: "1px solid #e2e8f0" }}
    >
      <Stack spacing={2}>
        {/* Remote Star Picker — ZERO mouse cursor needed on projector! */}
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle2" fontWeight={800} color="primary">
              Điều khiển Ngôi sao từ xa (Không cần di chuột sang màn chiếu)
            </Typography>
            {activeStar !== null && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<CloseIcon />}
                onClick={() => onControlStar({ activeStarIndex: null })}
              >
                Đóng sao #{activeStar + 1}
              </Button>
            )}
          </Stack>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {contest.round2.questions.map((_, idx) => {
              const isOpen = activeStar === idx;
              const isDone = completedSet.has(idx);
              const owner = contest.teams.find(
                (t) => t.assignedRound2Question === idx,
              );
              return (
                <Button
                  key={idx}
                  size="small"
                  variant={isOpen ? "contained" : "outlined"}
                  color={isOpen ? "warning" : isDone ? "success" : "primary"}
                  startIcon={isDone && !isOpen ? <CheckCircleIcon /> : <StarIcon />}
                  onClick={() =>
                    onControlStar({
                      activeStarIndex: isOpen ? null : idx,
                    })
                  }
                  sx={{ fontWeight: 800 }}
                >
                  Sao {idx + 1}
                  {owner ? ` (${owner.name})` : ""}
                </Button>
              );
            })}
          </Stack>

          {activeQuestion && (
            <Box
              sx={{
                mt: 1.5,
                p: 1.5,
                bgcolor: "#f0fdf4",
                borderRadius: 2,
                border: "1px solid #86efac",
              }}
            >
              <Typography variant="caption" fontWeight={800} color="#15803d">
                ĐANG CHIẾU NGÔI SAO #{(activeStar ?? 0) + 1}:
              </Typography>
              <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>
                {activeQuestion.question}
              </Typography>
              {activeAnswer && (
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mt={1}
                  pt={1}
                  borderTop="1px dashed #86efac"
                >
                  <Typography variant="caption" color="#166534">
                    <strong>Đáp án gợi ý:</strong> {activeAnswer}
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={Boolean(contest.round2.showAnswerOnStage)}
                        onChange={(e) =>
                          onControlStar({ showAnswerOnStage: e.target.checked })
                        }
                      />
                    }
                    label={
                      <Typography variant="caption" fontWeight={700}>
                        Chiếu đáp án
                      </Typography>
                    }
                  />
                </Stack>
              )}
            </Box>
          )}
        </Box>

        <Divider />

        {/* Round 2 Score Input (preserves colors & Round 1 scores!) */}
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle2" fontWeight={800}>
              Nhập điểm Vòng 2 (Điểm riêng Vòng 2)
            </Typography>
            <Button
              size="small"
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={() => onSaveRound2Scores(scores)}
            >
              Lưu điểm V2
            </Button>
          </Stack>

          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700 }}>Đội</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  Vòng 1
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  Điểm Vòng 2
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Tổng mới
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {contest.teams.map((team) => {
                const r1 = team.round1Score ?? 0;
                const r2 = scores[team.name] ?? 0;
                return (
                  <TableRow key={team.name}>
                    <TableCell sx={{ fontWeight: 700 }}>{team.name}</TableCell>
                    <TableCell align="center">{r1}</TableCell>
                    <TableCell align="center">
                      <TextField
                        type="number"
                        size="small"
                        value={r2}
                        onChange={(e) =>
                          setScores((prev) => ({
                            ...prev,
                            [team.name]: Number(e.target.value) || 0,
                          }))
                        }
                        sx={{ width: 88 }}
                        inputProps={{
                          style: { textAlign: "center", fontWeight: 800, padding: "4px 6px" },
                        }}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 900, color: "#2f846f" }}
                    >
                      {r1 + r2 + (team.round3Score ?? 0) + (team.bonusScore ?? 0)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>
      </Stack>
    </Paper>
  );
};
