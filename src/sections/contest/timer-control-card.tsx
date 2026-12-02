import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  FormControlLabel,
  LinearProgress,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import ReplayIcon from "@mui/icons-material/Replay";
import AddAlarmIcon from "@mui/icons-material/AddAlarm";
import { Contest, ContestSettings } from "@/types/contest";
import { useSyncedTimer } from "@/hooks/use-synced-timer";

type TimerControlCardProps = {
  contest: Contest;
  clockOffset: number;
  onTimerAction: (payload: {
    action: "start" | "pause" | "resume" | "reset" | "add";
    duration?: number;
    deltaSeconds?: number;
  }) => void;
  onUpdateSettings: (partial: Partial<ContestSettings>) => void;
  onTimerTick?: (secondsLeft: number) => void;
};

export const TimerControlCard = ({
  contest,
  clockOffset,
  onTimerAction,
  onUpdateSettings,
  onTimerTick,
}: TimerControlCardProps) => {
  const timer = useSyncedTimer({
    timer: contest.timer,
    clockOffset,
    onSecondTick: onTimerTick,
  });

  const [customSec, setCustomSec] = useState<string>("");

  const showTimerRelevant =
    contest.isStarted &&
    contest.currentState === "question" &&
    (contest.currentRound === 1 ||
      contest.currentRound === 3 ||
      (contest.currentRound === 2 &&
        contest.round2.activeStarIndex !== null &&
        contest.round2.activeStarIndex !== undefined));

  const statusColor =
    timer.isRunning
      ? timer.remainingSeconds <= 5
        ? "error"
        : "success"
      : timer.isPaused
        ? "warning"
        : "default";

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        opacity: showTimerRelevant ? 1 : 0.72,
      }}
    >
      <Stack spacing={1.5}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="subtitle2" fontWeight={800}>
              Đồng hồ đồng bộ (Server Timer)
            </Typography>
            <Chip
              size="small"
              color={statusColor}
              label={
                timer.isRunning
                  ? "ĐANG CHẠY"
                  : timer.isPaused
                    ? "TẠM DỪNG"
                    : timer.isEnded
                      ? "HẾT GIỜ"
                      : "SẴN SÀNG"
              }
              sx={{ fontWeight: 800, height: 22, fontSize: "0.7rem" }}
            />
          </Stack>

          <Typography
            sx={{
              fontFamily: "'Digital7', monospace",
              fontSize: "2rem",
              lineHeight: 1,
              fontWeight: 700,
              color:
                timer.isRunning && timer.remainingSeconds <= 5
                  ? "#dc2626"
                  : "#0f172a",
            }}
          >
            {timer.remainingSeconds}s / {timer.duration}s
          </Typography>
        </Stack>

        <LinearProgress
          variant="determinate"
          value={timer.progress}
          color={
            timer.remainingSeconds <= 5 && timer.isRunning
              ? "error"
              : "primary"
          }
          sx={{ height: 8, borderRadius: 4 }}
        />

        {/* Timer Action Buttons */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          {timer.isRunning ? (
            <Button
              size="small"
              variant="contained"
              color="warning"
              startIcon={<PauseIcon />}
              onClick={() => onTimerAction({ action: "pause" })}
            >
              Tạm dừng (Space)
            </Button>
          ) : timer.isPaused ? (
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<PlayArrowIcon />}
              onClick={() => onTimerAction({ action: "resume" })}
            >
              Tiếp tục (Space)
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              color="error"
              startIcon={<PlayArrowIcon />}
              disabled={!showTimerRelevant}
              onClick={() =>
                onTimerAction({
                  action: "start",
                  duration: Number(customSec) > 0 ? Number(customSec) : undefined,
                })
              }
              sx={{ fontWeight: 800 }}
            >
              Bắt đầu đếm ({Number(customSec) > 0 ? customSec : timer.duration}s)
            </Button>
          )}

          <Button
            size="small"
            variant="outlined"
            startIcon={<ReplayIcon />}
            disabled={!showTimerRelevant}
            onClick={() =>
              onTimerAction({
                action: "reset",
                duration: Number(customSec) > 0 ? Number(customSec) : undefined,
              })
            }
          >
            Đặt lại
          </Button>

          <Button
            size="small"
            variant="outlined"
            startIcon={<AddAlarmIcon />}
            disabled={!showTimerRelevant}
            onClick={() => onTimerAction({ action: "add", deltaSeconds: 10 })}
          >
            +10s
          </Button>

          <TextField
            size="small"
            type="number"
            placeholder="Giây"
            value={customSec}
            onChange={(e) => setCustomSec(e.target.value)}
            sx={{ width: 76 }}
            inputProps={{ min: 5, style: { padding: "4px 8px", fontSize: "0.82rem" } }}
          />
        </Stack>

        {/* Auto-flow toggles for Round 1 */}
        {contest.currentRound === 1 && (
          <Box
            sx={{
              pt: 1,
              borderTop: "1px dashed #cbd5e1",
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={Boolean(contest.settings?.autoStartTimer ?? true)}
                  onChange={(e) =>
                    onUpdateSettings({ autoStartTimer: e.target.checked })
                  }
                />
              }
              label={
                <Typography variant="caption" fontWeight={700}>
                  Tự đếm giờ khi mở câu hỏi
                </Typography>
              }
            />
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={Boolean(
                    contest.settings?.autoRevealOnTimeout ?? true,
                  )}
                  onChange={(e) =>
                    onUpdateSettings({ autoRevealOnTimeout: e.target.checked })
                  }
                />
              }
              label={
                <Typography variant="caption" fontWeight={700}>
                  Tự chốt & mở đáp án khi hết giờ / đủ đội
                </Typography>
              }
            />
          </Box>
        )}
      </Stack>
    </Paper>
  );
};
