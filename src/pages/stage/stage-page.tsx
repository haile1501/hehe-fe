import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import { useDispatch, useSelector } from "@/redux/store";
import {
  getContestById,
  setContestRealtime,
  setPresence,
} from "@/redux/slices/contest";
import { StageRenderer } from "@/components/stage/stage-renderer";
import { soundEngine } from "@/utils/sound-engine";
import { Contest, RoomPresence, SoundCue } from "@/types/contest";

export const StagePage = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useDispatch();
  const { contestDetail, clockOffset, presence } = useSelector(
    (state) => state.contest,
  );

  const socketRef = useRef<Socket | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [connected, setConnected] = useState(false);
  const [audioPrefs, setAudioPrefs] = useState(() => soundEngine.getPrefs());
  const [audioUnlocked, setAudioUnlocked] = useState(() =>
    soundEngine.isUnlocked(),
  );

  // Sync audio prefs if changed from Admin Control Console in another tab/window
  useEffect(() => {
    const syncPrefs = () => setAudioPrefs(soundEngine.getPrefs());
    const unsub = soundEngine.subscribe(syncPrefs);
    window.addEventListener("storage", syncPrefs);
    return () => {
      unsub();
      window.removeEventListener("storage", syncPrefs);
    };
  }, []);

  // Auto-hide cursor & floating toolbar after 1.8s of mouse inactivity
  const resetIdleTimer = useCallback(() => {
    setShowControls(true);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setShowControls(false);
    }, 1800);
  }, []);

  useEffect(() => {
    resetIdleTimer();
    const onMove = () => resetIdleTimer();
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [resetIdleTimer]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore fullscreen errors
    }
  };

  const handleUnlockAudio = async () => {
    const ok = await soundEngine.unlock();
    setAudioUnlocked(ok);
  };

  useEffect(() => {
    if (!id) return;
    dispatch(getContestById(id)).catch(() => {});
  }, [id, dispatch]);

  useEffect(() => {
    if (!id) return;
    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket", "polling"],
      query: { contestId: id, role: "stage" },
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
        if (payload?.cue && soundEngine.getPrefs().target === "stage") {
          soundEngine.play(payload.cue);
        }
      },
    );

    socket.on("presence-updated", (p: RoomPresence) => {
      dispatch(setPresence(p));
    });

    socket.on("play-sound", (payload: { sound: SoundCue }) => {
      if (payload?.sound && soundEngine.getPrefs().target === "stage") {
        soundEngine.play(payload.sound);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id, dispatch]);

  const handleTimerTick = useCallback((secondsLeft: number) => {
    if (soundEngine.getPrefs().target !== "stage") return;
    if (secondsLeft <= 5) {
      soundEngine.play("tick-urgent");
    } else {
      soundEngine.play("tick");
    }
  }, []);

  if (!id) {
    return (
      <Box
        sx={{
          width: "100vw",
          height: "100vh",
          bgcolor: "#0f172a",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="h5">Thiếu mã cuộc thi (?id=...)</Typography>
      </Box>
    );
  }

  if (!contestDetail) {
    return (
      <Box
        sx={{
          width: "100vw",
          height: "100vh",
          bgcolor: "#0f172a",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="h5" fontWeight={700}>
          Đang kết nối Màn Hình Trình Chiếu...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      onClick={() => {
        if (audioPrefs.target === "stage" && !audioUnlocked) {
          handleUnlockAudio();
        }
      }}
      sx={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        userSelect: "none",
        cursor: showControls ? "default" : "none",
      }}
    >
      <StageRenderer
        contest={contestDetail}
        clockOffset={clockOffset}
        mode="stage"
        presence={presence}
        onTimerTick={handleTimerTick}
      />

      {/* Auto-hiding presentation toolbar (completely hidden when mouse idle!) */}
      <Stack
        direction="row"
        spacing={1.2}
        alignItems="center"
        sx={{
          position: "fixed",
          bottom: 18,
          right: 20,
          zIndex: 9999,
          opacity: showControls ? 1 : 0,
          pointerEvents: showControls ? "auto" : "none",
          transition: "opacity 0.35s ease",
          bgcolor: "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(8px)",
          px: 2,
          py: 1,
          borderRadius: 3,
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        <Chip
          size="small"
          label={connected ? "Đã kết nối" : "Mất kết nối"}
          color={connected ? "success" : "error"}
          sx={{ fontWeight: 700 }}
        />

        {audioPrefs.target === "stage" ? (
          <Button
            size="small"
            variant={audioUnlocked ? "outlined" : "contained"}
            color={audioUnlocked ? "inherit" : "warning"}
            startIcon={audioPrefs.muted ? <VolumeOffIcon /> : <VolumeUpIcon />}
            onClick={handleUnlockAudio}
            sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.35)" }}
          >
            {audioUnlocked ? "Âm thanh: Sẵn sàng" : "Bấm bật âm thanh"}
          </Button>
        ) : (
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.75)" }}>
            Âm thanh phát từ Máy Điều Khiển
          </Typography>
        )}

        <Button
          size="small"
          variant="contained"
          startIcon={
            isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />
          }
          onClick={toggleFullscreen}
          sx={{ bgcolor: "#2f846f", "&:hover": { bgcolor: "#236454" } }}
        >
          {isFullscreen ? "Thoát (F)" : "Toàn màn hình (F)"}
        </Button>
      </Stack>
    </Box>
  );
};
