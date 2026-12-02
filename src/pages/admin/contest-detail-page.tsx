import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import GroupsIcon from "@mui/icons-material/Groups";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import TvIcon from "@mui/icons-material/Tv";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useDispatch, useSelector } from "@/redux/store";
import {
  controlTimerApi,
  getContestById,
  navigateContestApi,
  overrideRound1ScoreApi,
  resetContestApi,
  saveRound3ScoresApi,
  setContestRealtime,
  setPresence,
  setRound3FinalistsApi,
  updateContestSettingsApi,
  updateRound2ScoresApi,
  updateRound2StarApi,
  updateTeams,
} from "@/redux/slices/contest";
import { useRouter } from "@/hooks/use-router";
import { useNotify } from "@/contexts/notification-context";
import {
  buildStepSequence,
  findCurrentStepIndex,
  getNextButtonMeta,
} from "@/utils/contest-steps";
import { soundEngine } from "@/utils/sound-engine";
import {
  Contest,
  ContestSettings,
  RoomPresence,
  SoundCue,
  StageOverlayMode,
} from "@/types/contest";
import { StagePreviewMonitor } from "@/sections/contest/stage-preview-monitor";
import { RoundNavigator } from "@/sections/contest/round-navigator";
import { TimerControlCard } from "@/sections/contest/timer-control-card";
import { Round1LivePanel } from "@/sections/contest/round1-live-panel";
import { Round2ControlPanel } from "@/sections/contest/round2-control-panel";
import { Round3ControlPanel } from "@/sections/contest/round3-control-panel";
import { TeamManagement } from "@/sections/contest/team-management";

export const ContestDetailPage = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useDispatch();
  const router = useRouter();
  const notify = useNotify();
  const {
    contestDetail: contest,
    clockOffset,
    presence,
  } = useSelector((state) => state.contest);

  const socketRef = useRef<Socket | null>(null);
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [resetMenuAnchor, setResetMenuAnchor] = useState<HTMLElement | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState<{
    scope: "all" | "round" | "question";
    title: string;
    description: string;
  } | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(getContestById(id)).catch(() => {
        notify.error("Không tải được dữ liệu cuộc thi");
      });
    }
  }, [id, dispatch, notify]);

  // Unlock controller audio cleanly on first interaction
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlock();
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  // Room-scoped Socket.IO connection
  useEffect(() => {
    if (!id) return;
    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket", "polling"],
      query: { contestId: id, role: "admin" },
    });
    socketRef.current = socket;

    socket.on(
      "contest-updated",
      (payload: {
        contest: Contest;
        serverNow?: number;
        cue?: SoundCue | null;
      }) => {
        if (payload?.contest) {
          dispatch(
            setContestRealtime({
              contest: payload.contest,
              serverNow: payload.serverNow,
            }),
          );
        }
        if (payload?.cue && soundEngine.getPrefs().target === "controller") {
          soundEngine.play(payload.cue);
        }
      },
    );

    socket.on("presence-updated", (p: RoomPresence) => {
      dispatch(setPresence(p));
    });

    socket.on("play-sound", (payload: { sound: SoundCue }) => {
      if (payload?.sound && soundEngine.getPrefs().target === "controller") {
        soundEngine.play(payload.sound);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id, dispatch]);

  const handleNext = useCallback(async () => {
    if (!id) return;
    try {
      await dispatch(navigateContestApi(id, { action: "next" }));
    } catch {
      notify.error("Không thể chuyển bước tiếp theo");
    }
  }, [id, dispatch, notify]);

  const handlePrev = useCallback(async () => {
    if (!id) return;
    try {
      await dispatch(navigateContestApi(id, { action: "prev" }));
    } catch {
      notify.error("Không thể quay lại bước trước");
    }
  }, [id, dispatch, notify]);

  const handleJump = useCallback(
    async (target: {
      round: number;
      questionIndex?: number;
      state?: string;
      reviewMode?: boolean;
    }) => {
      if (!id) return;
      try {
        await dispatch(
          navigateContestApi(id, { action: "jump", ...target }),
        );
      } catch {
        notify.error("Không thể chuyển tới bước đã chọn");
      }
    },
    [id, dispatch, notify],
  );

  const handleTimerAction = useCallback(
    async (payload: {
      action: "start" | "pause" | "resume" | "reset" | "add";
      duration?: number;
      deltaSeconds?: number;
    }) => {
      if (!id) return;
      try {
        await dispatch(controlTimerApi(id, payload));
      } catch {
        notify.error("Lỗi điều khiển đồng hồ");
      }
    },
    [id, dispatch, notify],
  );

  // Keyboard shortcuts for smooth single-operator live direction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!contest) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.code === "Space") {
        const timerStatus = contest.timer?.status || "idle";
        const canToggleTimer =
          contest.isStarted &&
          contest.currentState === "question" &&
          (contest.currentRound === 1 ||
            contest.currentRound === 3 ||
            (contest.currentRound === 2 &&
              contest.round2.activeStarIndex !== null &&
              contest.round2.activeStarIndex !== undefined));
        if (canToggleTimer) {
          e.preventDefault();
          if (timerStatus === "running") {
            handleTimerAction({ action: "pause" });
          } else if (timerStatus === "paused") {
            handleTimerAction({ action: "resume" });
          } else {
            handleTimerAction({ action: "start" });
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contest, handleNext, handlePrev, handleTimerAction]);

  const handleTimerTick = useCallback((secondsLeft: number) => {
    if (soundEngine.getPrefs().target !== "controller") return;
    soundEngine.play(secondsLeft <= 5 ? "tick-urgent" : "tick");
  }, []);

  const handleOpenStageWindow = () => {
    if (!id) return;
    const url = `${window.location.origin}/stage?id=${encodeURIComponent(id)}`;
    window.open(
      url,
      `stage_${id}`,
      "popup=yes,width=1280,height=720,menubar=no,toolbar=no,location=no,status=no",
    );
    notify.info(
      "Đã mở Màn hình Trình chiếu! Kéo cửa sổ sang màn chiếu mở rộng rồi nhấn F để Toàn màn hình.",
    );
  };

  const handleCopyContestantLink = () => {
    if (!id) return;
    const link = `${window.location.origin}/contestant/login?id=${encodeURIComponent(id)}`;
    navigator.clipboard.writeText(link);
    notify.success("Đã copy đường dẫn đăng nhập cho thí sinh!");
  };

  const handleUpdateSettings = async (partial: Partial<ContestSettings>) => {
    if (!id) return;
    try {
      await dispatch(updateContestSettingsApi(id, partial));
    } catch {
      notify.error("Không thể cập nhật cài đặt");
    }
  };

  const handleChangeOverlay = (overlay: StageOverlayMode) => {
    handleUpdateSettings({ stageOverlay: overlay });
  };

  const handlePlaySound = (cue: SoundCue) => {
    if (!id) return;
    if (soundEngine.getPrefs().target === "controller") {
      soundEngine.play(cue);
    } else {
      socketRef.current?.emit("play-sound-admin", {
        contestId: id,
        sound: cue,
      });
    }
  };

  const handleConfirmReset = async () => {
    if (!id || !confirmReset || !contest) return;
    try {
      await dispatch(
        resetContestApi(id, {
          scope: confirmReset.scope,
          round: contest.currentRound,
          questionIndex:
            contest.currentRound === 1
              ? contest.round1.currentQuestion
              : contest.currentRound === 3
                ? contest.round3.currentQuestion
                : undefined,
        }),
      );
      notify.success("Đã đặt lại thành công!");
    } catch {
      notify.error("Lỗi khi đặt lại cuộc thi");
    } finally {
      setConfirmReset(null);
    }
  };

  if (!contest) {
    return (
      <Stack alignItems="center" justifyContent="center" minHeight="70vh" spacing={2}>
        <CircularProgress />
        <Typography color="text.secondary">
          Đang tải Bảng điều khiển cuộc thi...
        </Typography>
      </Stack>
    );
  }

  const steps = buildStepSequence(contest);
  const stepIndex = findCurrentStepIndex(steps, contest);
  const currentStep = steps[stepIndex];
  const nextStep = steps[stepIndex + 1];
  const nextBtnMeta = getNextButtonMeta(contest);

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, py: 2, maxWidth: 1680, mx: "auto" }}>
      {/* TOP DIRECTOR HEADER BAR */}
      <Paper
        elevation={2}
        sx={{
          px: 2.5,
          py: 1.5,
          mb: 2.5,
          borderRadius: 3,
          border: "1px solid #e2e8f0",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1.5}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Tooltip title="Về danh sách cuộc thi">
              <IconButton onClick={() => router.push("/admin/contests?tab=0")}>
                <ArrowBackIcon />
              </IconButton>
            </Tooltip>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="h6" fontWeight={900} color="#0f172a">
                  {contest.name}
                </Typography>
                <Chip
                  size="small"
                  label={currentStep?.label || "Phòng chờ"}
                  color={
                    contest.currentState === "final-result"
                      ? "warning"
                      : contest.isStarted
                        ? "primary"
                        : "default"
                  }
                  sx={{ fontWeight: 800 }}
                />
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center" mt={0.3}>
                <Chip
                  size="small"
                  variant="outlined"
                  icon={<TvIcon fontSize="small" />}
                  color={presence.stages > 0 ? "success" : "default"}
                  label={
                    presence.stages > 0
                      ? `Màn chiếu: ${presence.stages} kết nối`
                      : "Chưa mở Màn chiếu"
                  }
                  sx={{ height: 22, fontSize: "0.73rem", fontWeight: 700 }}
                />
                <Chip
                  size="small"
                  variant="outlined"
                  icon={<GroupsIcon fontSize="small" />}
                  color={
                    presence.teams.length > 0 &&
                    presence.teams.length >= contest.teams.length
                      ? "success"
                      : "default"
                  }
                  label={`Thí sinh online: ${presence.teams.length}/${contest.teams.length}`}
                  sx={{ height: 22, fontSize: "0.73rem", fontWeight: 700 }}
                />
              </Stack>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              variant="contained"
              size="small"
              startIcon={<OpenInNewIcon />}
              onClick={handleOpenStageWindow}
              sx={{
                bgcolor: "#0f172a",
                fontWeight: 800,
                "&:hover": { bgcolor: "#1e293b" },
              }}
            >
              Mở Màn Hình Chiếu
            </Button>

            <Button
              variant="outlined"
              size="small"
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyContestantLink}
            >
              Copy Link Thí sinh
            </Button>

            <Button
              variant="outlined"
              size="small"
              startIcon={<GroupsIcon />}
              onClick={() => setTeamDialogOpen(true)}
            >
              Đội thi ({contest.teams.length})
            </Button>

            <Button
              variant="outlined"
              size="small"
              color="warning"
              startIcon={<RestartAltIcon />}
              onClick={(e) => setResetMenuAnchor(e.currentTarget)}
            >
              Thi lại / Reset
            </Button>

            <Tooltip title="Hướng dẫn chạy 1 máy + Phím tắt">
              <IconButton size="small" onClick={() => setHelpDialogOpen(true)}>
                <HelpOutlineIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

      {/* MAIN 2-COLUMN BROADCAST DIRECTOR WORKSPACE */}
      <Grid container spacing={2.5} alignItems="flex-start">
        {/* LEFT COLUMN: LIVE 16:9 MONITOR + SOUNDBOARD + BI-DIRECTIONAL NAVIGATOR */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack spacing={2.5}>
            <StagePreviewMonitor
              contest={contest}
              clockOffset={clockOffset}
              presence={presence}
              onChangeOverlay={handleChangeOverlay}
              onPlaySound={handlePlaySound}
            />

            <RoundNavigator contest={contest} onJump={handleJump} />
          </Stack>
        </Grid>

        {/* RIGHT COLUMN: DIRECTOR ACTION DECK + TIMER + CONTEXT PANEL */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2.5}>
            {/* PRIMARY FLOW CONTROLS (PREV / NEXT) */}
            <Paper
              elevation={3}
              sx={{ p: 2, borderRadius: 3, border: "1px solid #e2e8f0" }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5}>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<NavigateBeforeIcon />}
                    disabled={stepIndex <= 0}
                    onClick={handlePrev}
                    sx={{
                      minWidth: 128,
                      fontWeight: 800,
                      borderRadius: 2.5,
                    }}
                  >
                    Quay lại
                  </Button>

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    endIcon={!nextBtnMeta.disabled && <ArrowForwardIcon />}
                    disabled={nextBtnMeta.disabled}
                    onClick={handleNext}
                    sx={{
                      py: 1.6,
                      fontSize: "1.02rem",
                      fontWeight: 900,
                      borderRadius: 2.5,
                      bgcolor: nextBtnMeta.color,
                      "&:hover": {
                        bgcolor: nextBtnMeta.color,
                        filter: "brightness(0.92)",
                      },
                    }}
                  >
                    {nextBtnMeta.label}
                  </Button>
                </Stack>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  px={0.5}
                >
                  <Typography variant="caption" color="text.secondary">
                    Bước {stepIndex + 1}/{steps.length}
                    {nextStep ? ` • Tiếp theo: ${nextStep.label}` : " • Hoàn tất"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Phím tắt: <strong>←</strong> Quay lại • <strong>→</strong> Tiếp •{" "}
                    <strong>Space</strong> Đếm giờ
                  </Typography>
                </Stack>
              </Stack>
            </Paper>

            {/* SERVER-SYNCED TIMER CARD */}
            {contest.isStarted && contest.currentRound <= 3 && (
              <TimerControlCard
                contest={contest}
                clockOffset={clockOffset}
                onTimerAction={handleTimerAction}
                onUpdateSettings={handleUpdateSettings}
                onTimerTick={handleTimerTick}
              />
            )}

            {/* CONTEXT-SPECIFIC OPERATIONAL CARD */}
            {!contest.isStarted || contest.currentState === "waiting" ? (
              <Paper
                elevation={2}
                sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e2e8f0" }}
              >
                <Typography variant="subtitle1" fontWeight={800} mb={1.5}>
                  Chuẩn bị đội thi trước khi bắt đầu
                </Typography>
                <TeamManagement compact />
              </Paper>
            ) : contest.currentRound === 1 ? (
              <Round1LivePanel
                contest={contest}
                presence={presence}
                onResetCurrentQuestion={() =>
                  setConfirmReset({
                    scope: "question",
                    title: `Cho thi lại Câu ${contest.round1.currentQuestion + 1} (Vòng 1)?`,
                    description:
                      "Thao tác này sẽ xoá các đáp án đã nộp của riêng câu hỏi này và mở lại câu hỏi từ đầu để các đội thi lại.",
                  })
                }
                onOverrideScore={async (teamName, score) => {
                  if (!id) return;
                  try {
                    await dispatch(
                      overrideRound1ScoreApi(id, {
                        questionIndex: contest.round1.currentQuestion,
                        teamName,
                        score,
                      }),
                    );
                    notify.success(`Đã cập nhật điểm cho ${teamName}`);
                  } catch {
                    notify.error("Không thể cập nhật điểm");
                  }
                }}
              />
            ) : contest.currentRound === 2 ? (
              <Round2ControlPanel
                contest={contest}
                onSaveAssignments={async (assignments) => {
                  if (!id) return;
                  try {
                    const updatedTeams = contest.teams.map((t) => ({
                      ...t,
                      assignedRound2Question: assignments[t.name] ?? null,
                    }));
                    await dispatch(updateTeams(id, updatedTeams));
                    notify.success("Đã lưu phân bổ câu hỏi Vòng 2!");
                  } catch {
                    notify.error("Lỗi khi lưu phân bổ");
                  }
                }}
                onControlStar={async (payload) => {
                  if (!id) return;
                  try {
                    await dispatch(updateRound2StarApi(id, payload));
                  } catch {
                    notify.error("Lỗi điều khiển ngôi sao Vòng 2");
                  }
                }}
                onSaveRound2Scores={async (scores) => {
                  if (!id) return;
                  try {
                    await dispatch(updateRound2ScoresApi(id, scores));
                    notify.success("Đã lưu điểm Vòng 2!");
                  } catch {
                    notify.error("Lỗi khi lưu điểm Vòng 2");
                  }
                }}
                onSaveFinalists={async (teamNames) => {
                  if (!id) return;
                  try {
                    await dispatch(setRound3FinalistsApi(id, teamNames));
                    notify.success(
                      `Đã xác nhận ${teamNames.length} đội vào Chung kết Vòng 3!`,
                    );
                  } catch {
                    notify.error("Lỗi cập nhật đội Chung kết");
                  }
                }}
              />
            ) : contest.currentRound === 3 ? (
              <Round3ControlPanel
                contest={contest}
                onSaveRound3Scores={async (payload) => {
                  if (!id) return;
                  try {
                    await dispatch(saveRound3ScoresApi(id, payload));
                    notify.success(
                      payload.advanceToScoreboard
                        ? "Đã lưu điểm và chiếu BXH Vòng 3!"
                        : "Đã lưu điểm Câu hỏi Vòng 3!",
                    );
                  } catch {
                    notify.error("Lỗi khi lưu điểm Vòng 3");
                  }
                }}
                onSaveFinalists={async (teamNames) => {
                  if (!id) return;
                  try {
                    await dispatch(setRound3FinalistsApi(id, teamNames));
                    notify.success("Đã cập nhật 2 đội Chung kết!");
                  } catch {
                    notify.error("Lỗi cập nhật đội Chung kết");
                  }
                }}
                onChangeScoreMode={(round3ScoreMode) =>
                  handleUpdateSettings({ round3ScoreMode })
                }
                onResetCurrentQuestion={() =>
                  setConfirmReset({
                    scope: "question",
                    title: `Cho thi lại Câu ${contest.round3.currentQuestion + 1} (Vòng 3)?`,
                    description:
                      "Thao tác này sẽ xoá điểm của riêng câu hỏi này và quay về bước Chiếu câu hỏi.",
                  })
                }
              />
            ) : (
              <Paper
                elevation={2}
                sx={{ p: 3, borderRadius: 3, textAlign: "center" }}
              >
                <Typography variant="h6" fontWeight={900} color="primary" gutterBottom>
                  🏆 Cuộc thi đã hoàn tất!
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Bảng xếp hạng tổng kết toàn bộ các đội đang được trình chiếu.
                  Bạn có thể tái sử dụng cuộc thi này bất kỳ lúc nào bằng nút
                  "Thi lại / Reset".
                </Typography>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<RestartAltIcon />}
                  onClick={() =>
                    setConfirmReset({
                      scope: "all",
                      title: "Reset toàn bộ cuộc thi để thi lại?",
                      description:
                        "Giữ nguyên toàn bộ câu hỏi và danh sách đội, chỉ xoá điểm số và đáp án đã chơi để bắt đầu lại từ Phòng chờ.",
                    })
                  }
                >
                  Reset toàn bộ cuộc thi (Thi lại từ đầu)
                </Button>
              </Paper>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* RESET / REPLAY MENU */}
      <Menu
        anchorEl={resetMenuAnchor}
        open={Boolean(resetMenuAnchor)}
        onClose={() => setResetMenuAnchor(null)}
      >
        {(contest.currentRound === 1 || contest.currentRound === 3) &&
          contest.isStarted && (
            <MenuItem
              onClick={() => {
                setResetMenuAnchor(null);
                setConfirmReset({
                  scope: "question",
                  title: `Cho thi lại câu hiện tại (Vòng ${contest.currentRound})?`,
                  description:
                    "Chỉ xoá đáp án & điểm của câu đang mở và khởi động lại câu này. Các câu khác giữ nguyên.",
                });
              }}
            >
              <ListItemIcon>
                <RestartAltIcon fontSize="small" color="warning" />
              </ListItemIcon>
              <ListItemText
                primary="Thi lại câu hiện tại"
                secondary="Xoá kết quả riêng câu đang mở"
              />
            </MenuItem>
          )}

        {contest.isStarted && contest.currentRound <= 3 && (
          <MenuItem
            onClick={() => {
              setResetMenuAnchor(null);
              setConfirmReset({
                scope: "round",
                title: `Reset toàn bộ Vòng ${contest.currentRound}?`,
                description: `Xoá kết quả & điểm của Vòng ${contest.currentRound} và đưa về đầu vòng. Điểm các vòng khác được giữ nguyên.`,
              });
            }}
          >
            <ListItemIcon>
              <RestartAltIcon fontSize="small" color="warning" />
            </ListItemIcon>
            <ListItemText
              primary={`Thi lại Vòng ${contest.currentRound}`}
              secondary="Reset điểm & tiến độ riêng vòng này"
            />
          </MenuItem>
        )}

        <Divider />

        <MenuItem
          onClick={() => {
            setResetMenuAnchor(null);
            setConfirmReset({
              scope: "all",
              title: "Reset toàn bộ cuộc thi?",
              description:
                "Giữ nguyên toàn bộ câu hỏi & danh sách đội thi, đặt toàn bộ điểm về 0 và quay lại Phòng chờ.",
            });
          }}
        >
          <ListItemIcon>
            <RestartAltIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText
            primary="Reset toàn bộ cuộc thi"
            secondary="Giữ nguyên đề & đội, thi lại từ đầu"
          />
        </MenuItem>
      </Menu>

      {/* CONFIRM RESET DIALOG */}
      <Dialog
        open={Boolean(confirmReset)}
        onClose={() => setConfirmReset(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>{confirmReset?.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{confirmReset?.description}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmReset(null)}>Huỷ</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleConfirmReset}
          >
            Xác nhận Reset
          </Button>
        </DialogActions>
      </Dialog>

      {/* TEAM MANAGEMENT MODAL */}
      <Dialog
        open={teamDialogOpen}
        onClose={() => setTeamDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={800}>Quản lý đội thi</DialogTitle>
        <DialogContent dividers>
          <TeamManagement compact onSaved={() => setTeamDialogOpen(false)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTeamDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* 1-MACHINE SETUP & SHORTCUTS HELP DIALOG */}
      <Dialog
        open={helpDialogOpen}
        onClose={() => setHelpDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={800}>
          Hướng dẫn vận hành 1 máy duy nhất (Sân khấu chuyên nghiệp)
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Alert severity="success">
              Hệ thống đã tích hợp sẵn <strong>Điều khiển + Xem trước + Âm thanh</strong>{" "}
              trên cùng 1 máy tính duy nhất!
            </Alert>
            <Typography variant="body2">
              <strong>Bước 1:</strong> Cắm dây HDMI/Máy chiếu chọn chế độ{" "}
              <strong>Extend Display (Mở rộng màn hình)</strong> thay vì Duplicate.
            </Typography>
            <Typography variant="body2">
              <strong>Bước 2:</strong> Bật{" "}
              <strong>Do Not Disturb / Focus (Không làm phiền)</strong> trên máy
              tính để chặn 100% thông báo hệ thống hiện lên màn chiếu.
            </Typography>
            <Typography variant="body2">
              <strong>Bước 3:</strong> Bấm nút{" "}
              <strong>"Mở Màn Hình Chiếu"</strong> trên thanh công cụ → kéo cửa sổ
              mới sang màn chiếu phụ → nhấn phím <strong>F</strong> để Toàn màn
              hình. Con trỏ chuột sẽ tự động ẩn sau 1.8 giây!
            </Typography>
            <Typography variant="body2">
              <strong>Bước 4:</strong> Giữ nguyên cửa sổ Điều khiển này ở màn hình
              laptop. Mọi thao tác (chọn Ngôi sao V2, đếm giờ, hiện đáp án, phát
              âm thanh, Màn chờ / Blackout) đều điều khiển từ xa mà không cần đụng
              chuột sang màn chiếu!
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setHelpDialogOpen(false)}>
            Đã hiểu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
