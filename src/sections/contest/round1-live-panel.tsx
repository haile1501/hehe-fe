import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import ReplayIcon from "@mui/icons-material/Replay";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { Contest, RoomPresence } from "@/types/contest";

type Round1LivePanelProps = {
  contest: Contest;
  presence: RoomPresence;
  onResetCurrentQuestion: () => void;
  onOverrideScore: (teamName: string, score: number) => void;
};

export const Round1LivePanel = ({
  contest,
  presence,
  onResetCurrentQuestion,
  onOverrideScore,
}: Round1LivePanelProps) => {
  const qIdx = contest.round1.currentQuestion;
  const question = contest.round1.questions[qIdx];
  const [editTarget, setEditTarget] = useState<{
    teamName: string;
    score: number;
  } | null>(null);

  if (!question) return null;

  const onlineSet = new Set(presence.teams || []);
  const answersByTeam = new Map(
    (question.teamAnswers || []).map((a) => [a.teamName, a]),
  );

  return (
    <Paper
      elevation={2}
      sx={{ p: 2, borderRadius: 3, border: "1px solid #e2e8f0" }}
    >
      <Stack spacing={1.5}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1}
        >
          <Box>
            <Typography variant="subtitle2" fontWeight={800} color="primary">
              Theo dõi Vòng 1 • Câu {qIdx + 1}/{contest.round1.questions.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Đáp án đúng:{" "}
              <strong style={{ color: "#15803d" }}>
                {question.correctAnswer}
              </strong>{" "}
              • Đã nộp: {question.teamAnswers?.length || 0}/{contest.teams.length}
            </Typography>
          </Box>

          <Button
            size="small"
            variant="outlined"
            color="warning"
            startIcon={<ReplayIcon />}
            onClick={onResetCurrentQuestion}
          >
            Thi lại câu này
          </Button>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "#f8fafc" }}>
              <TableCell sx={{ fontWeight: 700 }}>Đội</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>
                Chọn
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>
                Thời gian
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Điểm câu {qIdx + 1}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {contest.teams.map((team) => {
              const ans = answersByTeam.get(team.name);
              const isOnline = onlineSet.has(team.name);
              const qScore =
                team.round1Scores?.[String(qIdx)] ?? ans?.pointsAwarded ?? 0;

              return (
                <TableRow key={team.name} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box
                        sx={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          bgcolor: isOnline ? "#16a34a" : "#cbd5e1",
                        }}
                      />
                      <Typography variant="body2" fontWeight={700}>
                        {team.name}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="center">
                    {ans ? (
                      <Chip
                        size="small"
                        icon={
                          ans.isCorrect ? (
                            <CheckCircleIcon fontSize="small" />
                          ) : (
                            <CancelIcon fontSize="small" />
                          )
                        }
                        label={ans.answerLabel}
                        color={ans.isCorrect ? "success" : "error"}
                        sx={{ fontWeight: 800, height: 24 }}
                      />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Chưa chọn
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="caption" fontWeight={600}>
                      {ans?.elapsedMs
                        ? `${(ans.elapsedMs / 1000).toFixed(2)}s`
                        : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                      justifyContent="flex-end"
                    >
                      <Typography
                        variant="body2"
                        fontWeight={800}
                        color={qScore > 0 ? "success.main" : "text.secondary"}
                      >
                        {qScore > 0 ? `+${qScore}` : qScore}
                      </Typography>
                      <Tooltip title="Chỉnh điểm khiếu nại cho đội này">
                        <IconButton
                          size="small"
                          onClick={() =>
                            setEditTarget({ teamName: team.name, score: qScore })
                          }
                        >
                          <EditIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Stack>

      <Dialog
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Điều chỉnh điểm Câu {qIdx + 1}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Đội: <strong>{editTarget?.teamName}</strong>
          </Typography>
          <TextField
            fullWidth
            type="number"
            label="Điểm câu này"
            value={editTarget?.score ?? 0}
            onChange={(e) =>
              setEditTarget((prev) =>
                prev ? { ...prev, score: Number(e.target.value) } : null,
              )
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTarget(null)}>Huỷ</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (editTarget) {
                onOverrideScore(editTarget.teamName, editTarget.score);
              }
              setEditTarget(null);
            }}
          >
            Lưu điều chỉnh
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
