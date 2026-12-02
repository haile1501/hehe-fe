import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import GroupsIcon from "@mui/icons-material/Groups";
import { useRouter } from "@/hooks/use-router";
import { Contest } from "@/types/contest";
import { getContestStatusBadge } from "@/utils/contest-steps";

type ContestCardProps = {
  contest: Contest;
  onClone: () => void;
  onReset: () => void;
  onDelete: () => void;
};

export const ContestCard = ({
  contest,
  onClone,
  onReset,
  onDelete,
}: ContestCardProps) => {
  const { push } = useRouter();
  const status = getContestStatusBadge(contest);

  const openControl = () => {
    push(`/admin/contests/control?id=${contest._id}`);
  };

  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.2s, box-shadow 0.2s",
        ":hover": {
          transform: "translateY(-3px)",
          boxShadow: 6,
        },
      }}
    >
      <Box
        onClick={openControl}
        sx={{
          position: "relative",
          cursor: "pointer",
          height: 145,
          overflow: "hidden",
        }}
      >
        <CardMedia
          component="img"
          src="/assets/image-1.png"
          alt="thumbnail"
          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Chip
          label={status.label}
          color={status.color}
          size="small"
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            fontWeight: 800,
            bgcolor: status.color === "default" ? "rgba(255,255,255,0.92)" : undefined,
          }}
        />
        <Chip
          icon={<GroupsIcon fontSize="small" />}
          label={`${contest.teams?.length || 0} đội`}
          size="small"
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            bgcolor: "rgba(15,23,42,0.78)",
            color: "#fff",
            fontWeight: 700,
            "& .MuiChip-icon": { color: "#fff" },
          }}
        />
      </Box>

      <CardContent sx={{ flex: 1, pb: 1, cursor: "pointer" }} onClick={openControl}>
        <Typography variant="subtitle1" fontWeight={800} noWrap>
          {contest.name}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
          V1: {contest.round1?.questions?.length || 0} câu • V2:{" "}
          {contest.round2?.questions?.length || 0} câu • V3:{" "}
          {contest.round3?.questions?.length || 0} câu
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 1.5, pt: 0, justifyContent: "space-between" }}>
        <Button
          size="small"
          variant="contained"
          startIcon={<PlayCircleOutlineIcon />}
          onClick={openControl}
          sx={{ fontWeight: 700 }}
        >
          Điều khiển
        </Button>

        <Stack direction="row" spacing={0.2}>
          <Tooltip title="Nhân bản cuộc thi (giữ nguyên đội & đề)">
            <IconButton size="small" onClick={onClone}>
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Reset điểm & thi lại từ đầu">
            <IconButton size="small" color="warning" onClick={onReset}>
              <RestartAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Xoá cuộc thi">
            <IconButton size="small" color="error" onClick={onDelete}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </CardActions>
    </Card>
  );
};
