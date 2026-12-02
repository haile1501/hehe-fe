import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import PaletteIcon from "@mui/icons-material/Palette";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useDispatch, useSelector } from "@/redux/store";
import { useEffect, useState } from "react";
import { updateTeams } from "@/redux/slices/contest";
import { Team } from "@/types/contest";
import { useNotify } from "@/contexts/notification-context";

const PALETTE = [
  "#2f846f",
  "#1976d2",
  "#e65100",
  "#7b1fa2",
  "#c62828",
  "#00838f",
];

type TeamManagementProps = {
  compact?: boolean;
  onSaved?: () => void;
};

export const TeamManagement = ({
  compact = false,
  onSaved,
}: TeamManagementProps) => {
  const { contestDetail } = useSelector((state) => state.contest);
  const dispatch = useDispatch();
  const notify = useNotify();

  const [draftTeams, setDraftTeams] = useState<Team[]>([]);
  const [draftTeam, setDraftTeam] = useState<Team | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (contestDetail?.teams) {
      setDraftTeams(
        contestDetail.teams.map((t, idx) => ({
          ...t,
          color: t.color || PALETTE[idx % PALETTE.length],
        })),
      );
    }
  }, [contestDetail?.teams]);

  if (!contestDetail) {
    return <Typography>Không tìm thấy cuộc thi</Typography>;
  }

  const handleAddTeam = () => {
    setEditingIndex(null);
    setDraftTeam({
      name: "",
      password: "",
      totalScore: 0,
      color: PALETTE[draftTeams.length % PALETTE.length],
    });
  };

  const handleEditTeam = (index: number) => {
    setEditingIndex(index);
    setDraftTeam({ ...draftTeams[index] });
  };

  const handleSaveDraft = () => {
    if (!draftTeam) return;
    const trimmedName = draftTeam.name.trim();
    const trimmedPassword = draftTeam.password.trim();

    if (!trimmedName) {
      notify.warning("Vui lòng nhập tên đội");
      return;
    }
    if (!trimmedPassword) {
      notify.warning("Vui lòng nhập mật khẩu");
      return;
    }

    const duplicate = draftTeams.some(
      (t, i) =>
        i !== editingIndex &&
        t.name.trim().toLowerCase() === trimmedName.toLowerCase(),
    );
    if (duplicate) {
      notify.warning("Tên đội đã tồn tại!");
      return;
    }

    const cleanTeam: Team = {
      ...draftTeam,
      name: trimmedName,
      password: trimmedPassword,
    };

    if (editingIndex !== null) {
      setDraftTeams((prev) =>
        prev.map((team, i) => (i === editingIndex ? cleanTeam : team)),
      );
    } else {
      setDraftTeams((prev) => [...prev, cleanTeam]);
    }

    setDraftTeam(null);
    setEditingIndex(null);
  };

  const handleDeleteDraft = (index: number) => {
    setDraftTeams((prev) => prev.filter((_, i) => i !== index));
    setDeleteIndex(null);
  };

  const handleSaveToServer = async () => {
    try {
      setLoading(true);
      await dispatch(updateTeams(contestDetail._id, draftTeams));
      notify.success("Đã lưu danh sách đội thi!");
      onSaved?.();
    } catch {
      notify.error("Lỗi khi lưu danh sách đội thi");
    } finally {
      setLoading(false);
    }
  };

  const copyTeamCreds = (team: Team) => {
    const loginUrl = `${window.location.origin}/contestant/login?id=${contestDetail._id}`;
    navigator.clipboard.writeText(
      `Link: ${loginUrl}\nMã cuộc thi: ${contestDetail._id}\nTên đội: ${team.name}\nMật khẩu: ${team.password}`,
    );
    notify.info(`Đã copy thông tin đăng nhập đội "${team.name}"`);
  };

  return (
    <Stack spacing={2}>
      {contestDetail.isStarted && (
        <Alert severity="info" sx={{ py: 0.5 }}>
          Cuộc thi đang diễn ra — bạn vẫn có thể chỉnh sửa mật khẩu, màu sắc hoặc
          thêm đội khẩn cấp mà không làm mất điểm số hiện có.
        </Alert>
      )}

      {draftTeams.length === 0 && !draftTeam && (
        <Alert severity="warning">
          Chưa có đội thi nào. Hãy thêm ít nhất 2 đội trước khi bắt đầu!
        </Alert>
      )}

      <Stack spacing={1.2}>
        {draftTeams.map((team, idx) => (
          <Box
            key={`${team.name}-${idx}`}
            sx={{
              p: compact ? 1.4 : 2,
              border: "1px solid #e2e8f0",
              borderRadius: 2,
              bgcolor: "#fff",
              borderLeft: `6px solid ${team.color || "#2f846f"}`,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              gap={1}
            >
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography fontWeight={800} variant="body1">
                    {team.name}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${team.totalScore ?? 0}đ`}
                    sx={{ height: 22, fontWeight: 700 }}
                  />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Mật khẩu: <strong>{team.password}</strong>
                </Typography>
              </Box>

              <Stack direction="row" spacing={0.5} alignItems="center">
                <Tooltip title="Copy link & mật khẩu cho đội">
                  <IconButton size="small" onClick={() => copyTeamCreds(team)}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => handleEditTeam(idx)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => setDeleteIndex(idx)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>
          </Box>
        ))}
      </Stack>

      {!draftTeam && (
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddTeam}
          sx={{ alignSelf: "flex-start", fontWeight: 700 }}
        >
          Thêm đội thi
        </Button>
      )}

      {draftTeam && (
        <Box
          sx={{
            p: 2,
            border: "1px dashed #94a3b8",
            borderRadius: 2,
            bgcolor: "#f8fafc",
          }}
        >
          <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
            {editingIndex !== null ? "Chỉnh sửa đội" : "Tạo đội mới"}
          </Typography>

          <Stack spacing={1.5}>
            <TextField
              fullWidth
              size="small"
              label="Tên đội"
              value={draftTeam.name}
              onChange={(e) =>
                setDraftTeam({ ...draftTeam, name: e.target.value })
              }
            />
            <TextField
              fullWidth
              size="small"
              label="Mật khẩu đăng nhập"
              value={draftTeam.password}
              onChange={(e) =>
                setDraftTeam({ ...draftTeam, password: e.target.value })
              }
            />
            <TextField
              fullWidth
              size="small"
              label="Màu đại diện"
              type="color"
              value={draftTeam.color}
              onChange={(e) =>
                setDraftTeam({ ...draftTeam, color: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PaletteIcon />
                  </InputAdornment>
                ),
              }}
            />

            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveDraft}
              >
                Xác nhận
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<CloseIcon />}
                onClick={() => {
                  setDraftTeam(null);
                  setEditingIndex(null);
                }}
              >
                Huỷ
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}

      <Button
        variant="contained"
        color="success"
        onClick={handleSaveToServer}
        disabled={loading}
        startIcon={<SaveIcon />}
        sx={{ fontWeight: 800 }}
      >
        {loading ? "Đang lưu..." : "Lưu danh sách đội lên hệ thống"}
      </Button>

      <Dialog open={deleteIndex !== null} onClose={() => setDeleteIndex(null)}>
        <DialogTitle>Xác nhận xoá đội</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Xoá đội{" "}
            <b>{deleteIndex !== null && draftTeams[deleteIndex]?.name}</b> khỏi
            danh sách? Hãy bấm "Lưu danh sách đội" để áp dụng.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteIndex(null)}>Huỷ</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() =>
              deleteIndex !== null && handleDeleteDraft(deleteIndex)
            }
          >
            Xoá
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
