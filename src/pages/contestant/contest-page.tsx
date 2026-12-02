import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "@/contexts/auth-context";
import { useNotify } from "@/contexts/notification-context";
import {
  getContestById,
  setContestRealtime,
  setPresence,
} from "@/redux/slices/contest";
import { useDispatch, useSelector } from "@/redux/store";
import { StageRenderer } from "@/components/stage/stage-renderer";
import { soundEngine } from "@/utils/sound-engine";
import { Contest, RoomPresence, SoundCue } from "@/types/contest";

export const ContestantContestPage = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useDispatch();
  const notify = useNotify();
  const { isAuthenticated, username, role, logout } = useAuth();
  const { contestDetail, clockOffset, presence } = useSelector(
    (state) => state.contest,
  );

  const socketRef = useRef<Socket | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [connected, setConnected] = useState(false);
  const [showViewerToolbar, setShowViewerToolbar] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isViewer = role === "viewer" || username === "viewer";

  useEffect(() => {
    if (id && isAuthenticated) {
      dispatch(getContestById(id)).catch(() => {});
    }
  }, [id, isAuthenticated, dispatch]);

  useEffect(() => {
    if (!id || !isAuthenticated) return;

    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket", "polling"],
      query: {
        contestId: id,
        role: isViewer ? "viewer" : "contestant",
        teamName: isViewer ? undefined : username || undefined,
      },
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on(
      "contest-updated",
      (payload: { contest: Contest; serverNow?: number; cue?: SoundCue | null }) => {
        if (payload?.contest) {
          dispatch(
            setContestRealtime({
              contest: payload.contest,
              serverNow: payload.serverNow,
            }),
          );
        }
        if (
          isViewer &&
          payload?.cue &&
          soundEngine.getPrefs().target === "stage"
        ) {
          soundEngine.play(payload.cue);
        }
      },
    );

    socket.on("presence-updated", (p: RoomPresence) => {
      dispatch(setPresence(p));
    });

    socket.on("play-sound", (payload: { sound: SoundCue }) => {
      if (
        isViewer &&
        payload?.sound &&
        soundEngine.getPrefs().target === "stage"
      ) {
        soundEngine.play(payload.sound);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id, isAuthenticated, isViewer, username, dispatch]);

  // Auto-hide cursor in viewer mode
  useEffect(() => {
    if (!isViewer) return;
    const onMove = () => {
      setShowViewerToolbar(true);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setShowViewerToolbar(false), 1800);
    };
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    onMove();
    window.addEventListener("mousemove", onMove);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [isViewer]);

  const handleSubmitRound1 = useCallback(
    (answerLabel: string) => {
      if (!socketRef.current || !contestDetail || !username || isViewer) return;
      socketRef.current.emit(
        "submit",
        {
          contestId: contestDetail._id,
          teamName: username,
          questionIndex: contestDetail.round1.currentQuestion,
          answer: answerLabel,
        },
        (ack?: { success: boolean; error?: string }) => {
          if (ack && !ack.success && ack.error) {
            notify.warning(ack.error);
          }
        },
      );
    },
    [contestDetail, username, isViewer, notify],
  );

  const handleSelectRound2Star = useCallback(
    (starIdx: number | null) => {
      if (!isViewer || !socketRef.current || !contestDetail) return;
      socketRef.current.emit("round2-star", {
        contestId: contestDetail._id,
        activeStarIndex: starIdx,
      });
    },
    [isViewer, contestDetail],
  );

  const handleTimerTick = useCallback(
    (secondsLeft: number) => {
      if (!isViewer || soundEngine.getPrefs().target !== "stage") return;
      soundEngine.play(secondsLeft <= 5 ? "tick-urgent" : "tick");
    },
    [isViewer],
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  if (!isAuthenticated) {
    const loginTarget = id
      ? `/contestant/login?id=${encodeURIComponent(id)}`
      : "/contestant/login";
    return <Navigate to={loginTarget} replace />;
  }

  if (!contestDetail) {
    return (
      <Box
        sx={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="h5" color="#fff" fontWeight={700}>
          Đang tải dữ liệu cuộc thi...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        cursor: isViewer && !showViewerToolbar ? "none" : "default",
      }}
    >
      <StageRenderer
        contest={contestDetail}
        clockOffset={clockOffset}
        mode={isViewer ? "stage" : "contestant"}
        teamName={username}
        presence={presence}
        onSubmitRound1={handleSubmitRound1}
        onSelectRound2Star={isViewer ? handleSelectRound2Star : undefined}
        onTimerTick={handleTimerTick}
      />

      {/* Minimal unobtrusive bottom status bar */}
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{
          position: "fixed",
          bottom: 14,
          right: 16,
          zIndex: 999,
          opacity: isViewer ? (showViewerToolbar ? 1 : 0) : 0.85,
          pointerEvents: isViewer && !showViewerToolbar ? "none" : "auto",
          transition: "opacity 0.3s ease",
          bgcolor: "rgba(15, 23, 42, 0.78)",
          backdropFilter: "blur(6px)",
          px: 1.5,
          py: 0.7,
          borderRadius: 3,
        }}
      >
        <Chip
          size="small"
          label={connected ? "Trực tuyến" : "Đang kết nối lại..."}
          color={connected ? "success" : "warning"}
          sx={{ fontWeight: 700, height: 24 }}
        />

        {isViewer && (
          <Button
            size="small"
            variant="contained"
            startIcon={
              isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />
            }
            onClick={toggleFullscreen}
            sx={{ bgcolor: "#2f846f", height: 28, fontSize: "0.75rem" }}
          >
            {isFullscreen ? "Thoát" : "Toàn màn hình"}
          </Button>
        )}

        <Button
          size="small"
          color="inherit"
          startIcon={<LogoutIcon fontSize="small" />}
          onClick={() => logout()}
          sx={{ color: "#e2e8f0", height: 28, fontSize: "0.75rem" }}
        >
          Thoát
        </Button>
      </Stack>
    </Box>
  );
};
