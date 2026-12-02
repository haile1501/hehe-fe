import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  ButtonGroup,
  Chip,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Slider,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import TvIcon from "@mui/icons-material/Tv";
import DevicesIcon from "@mui/icons-material/Devices";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import PausePresentationIcon from "@mui/icons-material/PausePresentation";
import LiveTvIcon from "@mui/icons-material/LiveTv";
import {
  Contest,
  RoomPresence,
  SoundCue,
  StageOverlayMode,
} from "@/types/contest";
import { StageRenderer } from "@/components/stage/stage-renderer";
import { AudioTarget, soundEngine } from "@/utils/sound-engine";

type StagePreviewMonitorProps = {
  contest: Contest;
  clockOffset: number;
  presence: RoomPresence;
  onChangeOverlay: (overlay: StageOverlayMode) => void;
  onPlaySound: (cue: SoundCue) => void;
};

const VIRTUAL_W = 1440;
const VIRTUAL_H = 810;

export const StagePreviewMonitor = ({
  contest,
  clockOffset,
  presence,
  onChangeOverlay,
  onPlaySound,
}: StagePreviewMonitorProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.42);
  const [previewTarget, setPreviewTarget] = useState<string>("__stage__");
  const [audioPrefs, setAudioPrefs] = useState(() => soundEngine.getPrefs());

  useEffect(() => {
    return soundEngine.subscribe(() => setAudioPrefs(soundEngine.getPrefs()));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width || 600;
      setScale(width / VIRTUAL_W);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const overlay = contest.settings?.stageOverlay || "none";
  const isStagePreview = previewTarget === "__stage__";

  const soundButtons: { label: string; cue: SoundCue; color: string }[] = [
    { label: "Đúng", cue: "correct", color: "#16a34a" },
    { label: "Sai", cue: "wrong", color: "#dc2626" },
    { label: "Hồi hộp", cue: "drumroll", color: "#7c3aed" },
    { label: "Vỗ tay", cue: "applause", color: "#0284c7" },
    { label: "Hết giờ", cue: "time-up", color: "#ea580c" },
    { label: "Chiến thắng", cue: "victory", color: "#ca8a04" },
  ];

  return (
    <Paper
      elevation={3}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        border: "1px solid #e2e8f0",
      }}
    >
      {/* Monitor Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        px={2}
        py={1.2}
        bgcolor="#0f172a"
        color="#fff"
        flexWrap="wrap"
        gap={1}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            size="small"
            label={
              overlay === "blackout"
                ? "BLACKOUT"
                : overlay === "standby"
                  ? "STANDBY"
                  : "● LIVE PREVIEW"
            }
            sx={{
              bgcolor:
                overlay === "none"
                  ? "#dc2626"
                  : overlay === "standby"
                    ? "#d97706"
                    : "#475569",
              color: "#fff",
              fontWeight: 800,
              fontSize: "0.72rem",
              height: 24,
            }}
          />
          <Typography variant="subtitle2" fontWeight={700}>
            {isStagePreview
              ? "Đang xem: Màn hình Sân khấu"
              : `Đang xem: Màn hình Đội "${previewTarget}"`}
          </Typography>
        </Stack>

        <FormControl size="small" sx={{ minWidth: 190 }}>
          <Select
            value={previewTarget}
            onChange={(e) => setPreviewTarget(e.target.value)}
            sx={{
              color: "#fff",
              height: 30,
              fontSize: "0.8rem",
              bgcolor: "rgba(255,255,255,0.1)",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "rgba(255,255,255,0.25)",
              },
              "& .MuiSvgIcon-root": { color: "#fff" },
            }}
          >
            <MenuItem value="__stage__">
              <Stack direction="row" spacing={1} alignItems="center">
                <TvIcon fontSize="small" />
                <span>Màn hình Sân khấu (Stage)</span>
              </Stack>
            </MenuItem>
            {contest.teams.map((t) => (
              <MenuItem key={t.name} value={t.name}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <DevicesIcon fontSize="small" />
                  <span>Màn hình Đội: {t.name}</span>
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {/* Scaled 16:9 Live Preview Canvas */}
      <Box
        ref={containerRef}
        sx={{
          width: "100%",
          aspectRatio: "16 / 9",
          position: "relative",
          overflow: "hidden",
          bgcolor: "#000",
        }}
      >
        <Box
          sx={{
            width: VIRTUAL_W,
            height: VIRTUAL_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        >
          <StageRenderer
            contest={contest}
            clockOffset={clockOffset}
            mode={isStagePreview ? "stage" : "contestant"}
            teamName={isStagePreview ? null : previewTarget}
            presence={presence}
            isPreview
          />
        </Box>
      </Box>

      {/* Screen Safety + Audio & Soundboard Bar */}
      <Stack spacing={1.5} p={2} bgcolor="#f8fafc">
        {/* Screen Overlay Controls */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography
              variant="caption"
              fontWeight={800}
              color="text.secondary"
              sx={{ textTransform: "uppercase" }}
            >
              Màn chiếu:
            </Typography>
            <ButtonGroup size="small">
              <Button
                variant={overlay === "none" ? "contained" : "outlined"}
                color="success"
                startIcon={<LiveTvIcon />}
                onClick={() => onChangeOverlay("none")}
              >
                Trực tiếp
              </Button>
              <Button
                variant={overlay === "standby" ? "contained" : "outlined"}
                color="warning"
                startIcon={<PausePresentationIcon />}
                onClick={() => onChangeOverlay("standby")}
              >
                Màn chờ
              </Button>
              <Button
                variant={overlay === "blackout" ? "contained" : "outlined"}
                color="inherit"
                startIcon={<VisibilityOffIcon />}
                onClick={() => onChangeOverlay("blackout")}
              >
                Tắt đen
              </Button>
            </ButtonGroup>
          </Stack>

          {/* Audio Volume & Target */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title={audioPrefs.muted ? "Bật âm thanh" : "Tắt tiếng"}>
              <IconButton
                size="small"
                color={audioPrefs.muted ? "error" : "primary"}
                onClick={() => soundEngine.setMuted(!audioPrefs.muted)}
              >
                {audioPrefs.muted ? <VolumeOffIcon /> : <VolumeUpIcon />}
              </IconButton>
            </Tooltip>
            <Slider
              size="small"
              value={Math.round(audioPrefs.volume * 100)}
              onChange={(_, v) => soundEngine.setVolume((v as number) / 100)}
              sx={{ width: 75 }}
              disabled={audioPrefs.muted}
            />
            <FormControl size="small">
              <Select
                value={audioPrefs.target}
                onChange={(e) =>
                  soundEngine.setTarget(e.target.value as AudioTarget)
                }
                sx={{ height: 30, fontSize: "0.75rem" }}
              >
                <MenuItem value="controller">Loa máy này (1 máy)</MenuItem>
                <MenuItem value="stage">Loa Màn chiếu (2 máy)</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Quick Soundboard */}
        <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography
            variant="caption"
            fontWeight={800}
            color="text.secondary"
            sx={{ textTransform: "uppercase", mr: 0.5 }}
          >
            Âm thanh:
          </Typography>
          {soundButtons.map((btn) => (
            <Button
              key={btn.cue}
              size="small"
              variant="outlined"
              onClick={() => onPlaySound(btn.cue)}
              sx={{
                borderColor: btn.color,
                color: btn.color,
                fontWeight: 700,
                fontSize: "0.75rem",
                px: 1.2,
                py: 0.3,
                minWidth: 0,
                "&:hover": {
                  bgcolor: btn.color,
                  color: "#fff",
                  borderColor: btn.color,
                },
              }}
            >
              {btn.label}
            </Button>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
};
