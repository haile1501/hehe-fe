import { useRouter } from "@/hooks/use-router";
import { Exam } from "@/types/exam";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

type ExamCardProps = {
  exam: Exam;
  onDelete: () => void;
};

export const ExamCard = ({ exam, onDelete }: ExamCardProps) => {
  const { push } = useRouter();

  const openEditor = () => {
    push(`/admin/contests/edit-exam?id=${exam._id}`);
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
        onClick={openEditor}
        sx={{ height: 140, cursor: "pointer", overflow: "hidden" }}
      >
        <CardMedia
          component="img"
          src="/assets/image-1.png"
          alt="thumbnail"
          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Box>

      <CardContent sx={{ flex: 1, pb: 1, cursor: "pointer" }} onClick={openEditor}>
        <Typography variant="subtitle1" fontWeight={800} noWrap>
          {exam.name}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
          Vòng 1: {exam.round1?.questions?.length || 0} • Vòng 2:{" "}
          {exam.round2?.questions?.length || 0} • Vòng 3:{" "}
          {exam.round3?.questions?.length || 0}
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 1.5, pt: 0, justifyContent: "space-between" }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<EditIcon />}
          onClick={openEditor}
          sx={{ fontWeight: 700 }}
        >
          Chỉnh sửa
        </Button>
        <Tooltip title="Xoá đề thi">
          <IconButton size="small" color="error" onClick={onDelete}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
};
